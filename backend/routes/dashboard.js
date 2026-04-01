import express from 'express';
import db from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    const [totalIntake] = await db.query('SELECT SUM(total_intake) as total FROM programs');
    const [admitted] = await db.query("SELECT COUNT(*) as total FROM applicants WHERE status = 'Confirmed'");
    const [allocated] = await db.query("SELECT COUNT(*) as total FROM applicants WHERE status IN ('Allocated','Confirmed')");
    const [quotaStats] = await db.query('SELECT quota_name, SUM(total_seats) as total, SUM(filled_seats) as filled FROM quotas GROUP BY quota_name');
    const [pendingDocs] = await db.query(`
        SELECT COUNT(DISTINCT applicant_id) as total FROM documents WHERE status = 'Pending'`);
    const [pendingFees] = await db.query("SELECT COUNT(*) as total FROM admissions WHERE fee_status = 'Pending'");
    const [programs] = await db.query(`
        SELECT p.name, p.total_intake, SUM(q.filled_seats) as filled
        FROM programs p LEFT JOIN quotas q ON q.program_id = p.id
        GROUP BY p.id`);

    res.json({
        totalIntake: totalIntake[0].total || 0,
        admitted: admitted[0].total,
        allocated: allocated[0].total,
        quotaStats,
        pendingDocs: pendingDocs[0].total,
        pendingFees: pendingFees[0].total,
        programs,
    });
});

export default router;