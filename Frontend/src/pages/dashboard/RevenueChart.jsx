/* eslint-disable react/prop-types */
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RevenueChart = ({ monthlySales = [] }) => {
  const year = new Date().getFullYear();
  const ordersByMonth = new Map(
    monthlySales.map((month) => [month._id, Number(month.totalOrders) || 0])
  );
  const monthLabels = Array.from({ length: 12 }, (_, index) =>
    new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(year, index, 1))
  );
  const orderCounts = Array.from({ length: 12 }, (_, index) => {
    const monthKey = `${year}-${String(index + 1).padStart(2, '0')}`;
    return ordersByMonth.get(monthKey) || 0;
  });

  const data = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Orders',
        data: orderCounts,
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Orders per month (${year})`,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-3xl rounded-lg bg-white p-4 shadow-lg">
      <h2 className="mb-4 text-center text-xl font-bold text-gray-800 sm:text-2xl">Orders per month</h2>
      <div className="relative h-64 w-full sm:h-80">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};

export default RevenueChart;