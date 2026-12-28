import React, { useCallback, useEffect, useState } from 'react';
import api from '../../utils/api';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const TIMES = ['8:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00'];
const empty = { day: DAYS[0], time: TIMES[0], subject: '', room: '', group: '' };

// id: teacher id or user id. editable: admin controls.
const Timetable = ({ id, editable = false }) => {
    const [data, setData] = useState({ slots: [] });
    const [form, setForm] = useState(empty);
    const [error, setError] = useState('');

    const fail = (e) => setError(e.response?.data?.error || 'Something went wrong');
    const load = useCallback(() => api.get(`/timetable/${id}`).then((r) => setData(r.data)).catch(fail), [id]);
    useEffect(() => { load(); }, [load]);

    const run = (request) => {
        setError('');
        return request.then(load).catch(fail);
    };
    const add = (e) => {
        e.preventDefault();
        run(api.post('/timetable/add', { ...form, teacherId: data.teacherId }));
    };
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    return (
        <div className="p-6 bg-white rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold mb-4">Emploi du temps</h2>
            {error && <p className="text-red-500 mb-3">{error}</p>}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr>
                            <th className="border p-2" />
                            {DAYS.map((d) => <th key={d} className="border p-2 bg-gray-100">{d}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {TIMES.map((time) => (
                            <tr key={time}>
                                <td className="border p-2 bg-gray-50 text-center">{time}</td>
                                {DAYS.map((day) => {
                                    const slot = data.slots.find((s) => s.day === day && s.time === time);
                                    return (
                                        <td key={day} className="border p-2">
                                            {slot ? (
                                                <div className="bg-teal-50 p-2 rounded">
                                                    <p className="font-medium text-teal-700">{slot.subject}</p>
                                                    <p className="text-sm">Salle: {slot.room}</p>
                                                    <p className="text-sm">Groupe: {slot.group}</p>
                                                    {editable && (
                                                        <button className="text-sm text-red-600" onClick={() => run(api.delete(`/timetable/${slot._id}`))}>
                                                            Supprimer
                                                        </button>
                                                    )}
                                                </div>
                                            ) : '-'}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {editable && (
                <form onSubmit={add} className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                    <select name="day" value={form.day} onChange={change} className="border p-2 rounded">
                        {DAYS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                    <select name="time" value={form.time} onChange={change} className="border p-2 rounded">
                        {TIMES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                    {[['subject', 'Matière'], ['room', 'Salle'], ['group', 'Groupe']].map(([name, label]) => (
                        <input key={name} name={name} placeholder={label} value={form[name]} onChange={change} className="border p-2 rounded" required />
                    ))}
                    <button type="submit" className="bg-teal-600 text-white rounded p-2">Ajouter</button>
                </form>
            )}
        </div>
    );
};

export default Timetable;
