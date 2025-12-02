import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ChartData {
  month: string;
  income: number;
  expenses: number;
  netIncome: number;
}

const data: ChartData[] = [
  { month: 'Jan', income: 4200, expenses: 3200, netIncome: 1000 },
  { month: 'Feb', income: 4500, expenses: 3400, netIncome: 1100 },
  { month: 'Mar', income: 4100, expenses: 3100, netIncome: 1000 },
  { month: 'Apr', income: 4800, expenses: 3600, netIncome: 1200 },
  { month: 'May', income: 4600, expenses: 3300, netIncome: 1300 },
  { month: 'Jun', income: 4900, expenses: 3700, netIncome: 1200 },
  { month: 'Jul', income: 5200, expenses: 3900, netIncome: 1300 },
  { month: 'Aug', income: 5000, expenses: 3600, netIncome: 1400 },
  { month: 'Sep', income: 4800, expenses: 3400, netIncome: 1400 },
  { month: 'Oct', income: 5100, expenses: 3800, netIncome: 1300 },
  { month: 'Nov', income: 5300, expenses: 4000, netIncome: 1300 },
  { month: 'Dec', income: 5500, expenses: 4200, netIncome: 1300 },
];

export default function IncomeVsExpenseChart() {
  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(71 85 105)" />
          <XAxis 
            dataKey="month" 
            stroke="rgb(148 163 184)"
            fontSize={12}
          />
          <YAxis 
            stroke="rgb(148 163 184)"
            fontSize={12}
            tickFormatter={(value) => `$${value.toLocaleString()}`}
          />
          <Tooltip
            formatter={(value: number, name: string) => [
              `$${value.toLocaleString()}`,
              name === 'income' ? 'Income' : 
              name === 'expenses' ? 'Expenses' : 'Net Income'
            ]}
            labelFormatter={(label) => `Month: ${label}`}
            contentStyle={{
              backgroundColor: 'rgb(51 65 85)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
            }}
          />
          <Bar 
            dataKey="income" 
            fill="rgb(34 197 94)" 
            name="income"
            radius={[4, 4, 0, 0]}
          />
          <Bar 
            dataKey="expenses" 
            fill="rgb(239 68 68)" 
            name="expenses"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}