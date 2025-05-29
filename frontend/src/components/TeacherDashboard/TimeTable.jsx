import React from 'react';

const Timetable = () => {
  // Données statiques d'exemple
  const courses = [
    { 
      day: 'Lundi',
      time: '8:00 - 10:00',
      subject: 'Analyse de Données',
      room: 'B203',
      group: 'LIS2'
    },
    {
      day: 'Mardi',
      time: '10:00 - 12:00', 
      subject: 'Python',
      room: 'A14',
      group: 'CPI2'
    },
    {
      day: 'Jeudi',
      time: '14:00 - 16:00',
      subject: 'Machine Learning',
      room: 'C15',
      group: 'Ing 1 info'
    }
  ];

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
  const timeSlots = ['8:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00'];

  return (
    <div className="p-6 bg-white rounded-lg shadow-card">
      <h2 className="text-2xl font-bold mb-6">Emploi du temps  -  de 04/02/2025 jusqu'à 20/05/2025</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="bg-gray-100 p-3 border border-gray-200"></th>
              {days.map(day => (
                <th key={day} className="bg-gray-100 p-3 border border-gray-200">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody>
            {timeSlots.map(time => (
              <tr key={time}>
                <td className="p-3 border border-gray-200 text-center bg-gray-50">
                  {time}
                </td>
                {days.map(day => {
                  const course = courses.find(c => c.day === day && c.time.startsWith(time.split('-')[0]));
                  return (
                    <td key={day} className="p-3 border border-gray-200">
                      {course ? (
                        <div className="bg-teal-50 p-3 rounded-lg">
                          <div className="font-medium text-teal-700">
                            {course.subject}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            Salle: {course.room}
                          </div>
                          <div className="text-sm text-gray-600">
                            Groupe: {course.group}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium mb-2">Légende :</h3>
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <span className="w-3 h-3 bg-teal-500 rounded-full mr-2"></span>
            Cours magistral
          </span>
          <span className="flex items-center">
            <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
            Travaux pratiques
          </span>
        </div>
      </div>
    </div>
  );
};

export default Timetable;