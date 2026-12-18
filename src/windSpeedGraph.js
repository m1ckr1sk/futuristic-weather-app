import React from 'react';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';

const WindSpeedGraph = ({ data }) => {
  const chartData = {
    labels: data.map(entry => entry.dt_txt),
    datasets: [
      {
        label: 'Wind Speed (mph)',
        data: data.map(entry => (entry.wind.speed * 2.237).toFixed(2)),
        fill: false,
        backgroundColor: 'rgba(0, 255, 204, 0.5)',
        borderColor: 'rgba(0, 255, 204, 1)',
      },
    ],
  };

  const options = {
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'hour',
        },
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default WindSpeedGraph;