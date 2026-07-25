import mongoose from 'mongoose';
import { Member } from '../models/Member.js';
import { Scheme } from '../models/Scheme.js';
import { ApiError } from '../middleware/errorHandler.js';
import { checkEligibility } from '../services/eligibility.js';
import { complete, toPipeline } from '../services/ai.js';
import { audit } from '../services/audit.js';

// --- Citizen assistant: grounded in the citizen's real profile + scheme rules ---
export async function citizenAsk(req, res) {
  const member = await Member.findOne({ user: req.user.id });
  const schemes = await Scheme.find({ isActive: true });

  // Build real context so the model retrieves, not hallucinates.
  const profile = member
    ? { name: member.name, income: member.income, caste: member.caste, address: member.address, dob: member.dob }
    : null;
  const schemeContext = schemes.map((s) => {
    const elig = member ? checkEligibility(member, s) : { eligible: null, reasons: [] };
    return { name: s.name, description: s.description, requiredDocuments: s.requiredDocuments, benefit: s.benefit, eligibility: elig };
  });

  const system =
    'You are a helpful assistant for a Village Panchayat. Answer ONLY using the CONTEXT provided. ' +
    'If the answer is not in the context, say you do not have that information. Be concise and clear.';
  const userText = `CONTEXT:\nCitizen profile: ${JSON.stringify(profile)}\nActive schemes: ${JSON.stringify(schemeContext)}\n\nQuestion: ${req.body.message}`;

  const answer = await complete(system, userText);
  res.json({ answer });
}

// --- Admin assistant: drafting/summarizing (free-form, grounded when data passed) ---
export async function adminAssist(req, res) {
  const system =
    'You assist a Panchayat administrator with drafting official letters, summarizing member records, ' +
    'and writing meeting summaries. Keep an official, respectful tone.';
  const answer = await complete(system, req.body.message);
  res.json({ answer });
}

// --- Admin NL -> read-only aggregation. Generated, VALIDATED, then executed. ---
const WRITE_STAGES = ['$out', '$merge', '$function', '$where', '$accumulator'];
const ALLOWED_COLLECTIONS = { members: Member, schemes: Scheme };

function assertReadOnly(pipeline) {
  const json = JSON.stringify(pipeline);
  for (const bad of WRITE_STAGES) {
    if (json.includes(bad)) throw new ApiError(400, 'UNSAFE_QUERY', `Disallowed stage: ${bad}`);
  }
  if (!Array.isArray(pipeline)) throw new ApiError(400, 'UNSAFE_QUERY', 'Pipeline must be an array');
  if (pipeline.length > 10) throw new ApiError(400, 'UNSAFE_QUERY', 'Pipeline too long');
}

export async function adminQuery(req, res) {
  const schemaHint =
    'Collections: members(name,income,caste,gender,dob,address.pincode,createdAt), ' +
    'schemes(name,isActive,createdAt). Use only these.';
  let spec;
  try {
    spec = await toPipeline(req.body.prompt, schemaHint);
  } catch {
    throw new ApiError(502, 'AI_ERROR', 'Could not generate a valid query');
  }

  const Model = ALLOWED_COLLECTIONS[spec.collection];
  if (!Model) throw new ApiError(400, 'UNSAFE_QUERY', `Collection not allowed: ${spec.collection}`);
  assertReadOnly(spec.pipeline);

  // Extra guard: run with a read-preference and a hard limit.
  const capped = [...spec.pipeline, { $limit: 200 }];
  const result = await Model.aggregate(capped).option({ maxTimeMS: 5000 });
  await audit(req, 'ai.query_executed', { meta: { collection: spec.collection, pipeline: spec.pipeline } });
  res.json({ collection: spec.collection, pipeline: spec.pipeline, result });
}
