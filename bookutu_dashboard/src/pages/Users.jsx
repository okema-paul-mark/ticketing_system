import { useState } from 'react';
import { Plus, Search, Filter, Edit, Trash2, Eye } from 'lucide-react';

const Users = () => {
  
  const Users = [
    {
      id: 1,
      name: 'Afrobeats Festival',
      date: '2024-03-15',
      venue: 'Kololo Airstrip',
      tickets: 1250,
      sold: 980,
      status: 'Active',
      category: 'Music'
    },
    {
      id: 2,
      name: 'Tech Summit Uganda',
      date: '2024-03-20',
      venue: 'Serena Hotel',
      tickets: 800,
      sold: 650,
      status: 'Active',
      category: 'Conference'
    },
    {
      id: 3,
      name: 'Comedy Night',
      date: '2024-03-18',
      venue: 'National Theatre',
      tickets: 300,
      sold: 300,
      status: 'Sold Out',
      category: 'Comedy'
    },
    {
      id: 4,
      name: 'Food Festival',
      date: '2024-03-25',
      venue: 'Lugogo Cricket Oval',
      tickets: 450,
      sold: 120,
      status: 'Active',
      category: 'Food'
    },
  ];


  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600">Manage all your Users</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
         <table>
            <thead>
              <tr>
                <th>User</th>
                <th>User1</th>
                <th>User2</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Okema</td>
                <td>Okema</td>
                <td>Okema</td>
              </tr>
            </tbody>
         </table>
        </div>
      </div>
    </div>
  );
};

export default Users;