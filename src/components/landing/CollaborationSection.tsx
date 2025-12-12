import { Check, Users } from 'lucide-react';

const CollaborationSection: React.FC = () => (
  <section className="py-24 bg-gray-50">
    <div className="max-w-7xl mx-auto px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-indigo-600 font-semibold text-xs uppercase tracking-wider">Collaboration</span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4 mb-6 leading-tight">Collaborate on Shared Finances</h2>
          <p className="text-gray-600 mb-8 leading-relaxed text-lg">Perfect for families, roommates, and teams. Create groups, share expenses, and manage budgets together. All changes are synced in real-time.</p>
          <div className="space-y-4">
            {['Invite group members', 'Manage permissions and roles', 'Real-time activity updates'].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="bg-gradient-to-br from-purple-100 via-pink-50 to-orange-50 rounded-3xl h-[450px] flex items-center justify-center shadow-2xl border border-purple-100">
            <div className="text-center">
              <div className="w-24 h-24 bg-indigo-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-xl">
                <Users className="w-12 h-12 text-white" />
              </div>
              <p className="text-indigo-700 font-semibold">Group Finance Dashboard</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default CollaborationSection;