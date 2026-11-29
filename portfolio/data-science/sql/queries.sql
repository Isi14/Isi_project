-- Example SQLite queries for the synthetic student-performance dataset.
-- The Python helper creates the student_performance table in an in-memory database.

-- 1. Basic record count and score averages.
SELECT
    COUNT(*) AS records,
    ROUND(AVG(previous_score), 2) AS average_previous_score,
    ROUND(AVG(final_score), 2) AS average_final_score
FROM student_performance;

-- 2. Compare average final score across attendance bands.
SELECT
    CASE
        WHEN attendance_percent < 70 THEN 'Below 70%'
        WHEN attendance_percent < 85 THEN '70–84%'
        ELSE '85% and above'
    END AS attendance_band,
    COUNT(*) AS records,
    ROUND(AVG(final_score), 2) AS average_final_score
FROM student_performance
GROUP BY attendance_band
ORDER BY attendance_band;

-- 3. Inspect the highest final scores (descriptive, not causal).
SELECT student_id, study_hours_per_week, attendance_percent, final_score
FROM student_performance
ORDER BY final_score DESC
LIMIT 10;
