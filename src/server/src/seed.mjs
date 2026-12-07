import { readFile } from 'node:fs/promises';
import { scryptSync } from 'node:crypto';
import { pool, transaction } from './db.mjs';
import { initialDemoMinute } from './config.mjs';
import { publicProfile } from './profile.mjs';
import { removePdf } from './storage.mjs';
import { applyPa4Seed } from '../../shared/demo-seed.mjs';

async function fixture(name) {
  return JSON.parse(await readFile(new URL('../../mock/data/' + name + '.json', import.meta.url), 'utf8'));
}
// Pre-generated, distinct salts for public demo accounts keep repeated seeds reproducible.
const salts = {
  exec: '37e05d1fe0134381bca72f537844e74c', studentA: '65627bc372d8102b901b9167190e5c36',
  studentB: '75cfb2483837f6fcad1c5c707f8032ad', 'int-content': '76b973bcc3f9f1b516b988e3f6d27cff',
  'int-comms': 'cbcd4e89f324579b33fc6f09b920f822'
};
const [accounts, applications, campaign, setup] = await Promise.all(['accounts','applications','campaign','setup'].map(fixture));
applyPa4Seed(accounts, applications);
const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
try {
  const oldFiles = await transaction(async client => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext(current_schema()), hashtext('clubflow-seed'))");
    await client.query(schema);
    await client.query('LOCK TABLE campaigns IN ACCESS EXCLUSIVE MODE');
    const files = await client.query('SELECT cv_key FROM applications WHERE cv_key IS NOT NULL');
    await client.query('TRUNCATE notifications, interviews, applications, positions, campaigns, applicants, users, demo_clock');
    await client.query('INSERT INTO demo_clock (minute) VALUES ($1)', [initialDemoMinute()]);
    const people = new Map();
    for (const app of applications) people.set(app.applicantId, [app.applicantId, 'applicant', app.studentName, app.email, null]);
    for (const account of accounts) {
      const salt = salts[account.key];
      const hash = salt + ':' + scryptSync(account.password, salt, 64).toString('hex');
      people.set(account.id, [account.id, account.role, account.name, account.email, hash]);
    }
    for (const person of people.values()) {
      await client.query('INSERT INTO users (id,role,name,email,password_hash) VALUES ($1,$2,$3,$4,$5)', person);
      if (person[1] === 'applicant') await client.query('INSERT INTO applicants (id) VALUES ($1)', [person[0]]);
    }
    const c = campaign.published;
    const lastNumber = Math.max(...applications.map(app => Number(app.id.slice(1))));
    await client.query('INSERT INTO campaigns (id,published,setup,last_application_no,draft) VALUES ($1,$2,$3,$4,$5)', [c.id,c,setup,lastNumber,campaign.draft]);
    for (const dept of c.departments) for (const pos of dept.positions) {
      await client.query('INSERT INTO positions (id,campaign_id,name,department_name) VALUES ($1,$2,$3,$4)', [pos.id,c.id,pos.name,dept.name]);
    }
    for (const app of applications) {
      await client.query(`INSERT INTO applications
        (id,campaign_id,applicant_id,position_id,profile,status,internal_note,submitted_at,outcome,outcome_published)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [app.id,c.id,app.applicantId,app.positionId,
        publicProfile(app,app.cvFileName),app.status,app.internalNote,app.submittedAt,app.outcome,app.outcomePublished]);
    }
    return files.rows;
  });
  for (const file of oldFiles) await removePdf(file.cv_key);
  console.log('Seeded %d applications and %d demo accounts.', applications.length, accounts.length);
} finally {
  await pool.end();
}
