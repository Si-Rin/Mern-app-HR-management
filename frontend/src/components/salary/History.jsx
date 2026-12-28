import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';

const History = ({ employeeId }) => {
    const params = useParams();
    const id = employeeId || params.id;
    const [salaries, setSalaries] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        setSalaries(null);
        setError('');
        api.get(`/salary/${id}`)
            .then(({ data }) => setSalaries(data.salaries))
            .catch((e) => setError(e.response?.data?.error || 'Failed to load salaries'));
    }, [id]);

    if (error) return <p className="p-6 text-red-500">{error}</p>;
    if (!salaries) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6">
            <h3 className="text-xl font-bold mb-4">Salary history</h3>
            {salaries.length === 0 ? <p>No salary recorded yet.</p> : (
                <table className="w-full bg-white text-left">
                    <thead className="bg-gray-50">
                        <tr>{['Pay date', 'Basic', 'Allowances', 'Deductions', 'Net'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                        {salaries.map((s) => (
                            <tr key={s._id} className="border-t">
                                <td className="p-3">{new Date(s.payDate).toLocaleDateString()}</td>
                                <td className="p-3">{s.basicSalary}</td>
                                <td className="p-3">{s.allowances}</td>
                                <td className="p-3">{s.deductions}</td>
                                <td className="p-3 font-semibold">{s.netSalary}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default History;
