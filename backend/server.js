import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import mastersRoutes from './routes/masters.js';
import applicantsRoutes from './routes/applicants.js';
import allocationsRoutes from './routes/allocations.js';
import dashboardRoutes from './routes/dashboard.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/masters', mastersRoutes);
app.use('/api/applicants', applicantsRoutes);
app.use('/api/allocations', allocationsRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});