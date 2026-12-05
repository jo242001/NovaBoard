import type { ReactNode } from 'react';
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { PRIORITY_META, STATUS_META, TASK_PRIORITIES, TASK_STATUSES } from '@/constants';
import type { DashboardStats } from '@/types';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

interface ChartCardProps {
  title: string;
  subtitle: string;
  span: number;
  children: ReactNode;
}

const ChartCard = ({ title, subtitle, span, children }: ChartCardProps) => (
  <Card sx={{ p: 2.5, gridColumn: { lg: `span ${span}` }, minWidth: 0 }}>
    <Typography variant="subtitle1">{title}</Typography>
    <Typography variant="caption" color="text.secondary">
      {subtitle}
    </Typography>
    <Box sx={{ mt: 2 }}>{children}</Box>
  </Card>
);

const Legend2 = ({ items }: { items: Array<{ label: string; color: string; value: number }> }) => (
  <Stack spacing={0.75} sx={{ mt: 2 }}>
    {items.map((item) => (
      <Stack key={item.label} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {item.label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {item.value}
        </Typography>
      </Stack>
    ))}
  </Stack>
);

export const DashboardCharts = ({ stats }: { stats: DashboardStats }) => {
  const theme = useTheme();
  const text = theme.palette.text.secondary;
  const grid = theme.palette.divider;
  const surface = theme.palette.background.paper;
  const primary = theme.palette.primary.main;

  const tooltip = {
    backgroundColor: theme.palette.mode === 'light' ? '#15171C' : '#2A2C33',
    titleColor: '#F5F6F8',
    bodyColor: '#D5D8DF',
    padding: 10,
    cornerRadius: 8,
    boxPadding: 4,
    usePointStyle: true,
  } as const;

  const font = { family: theme.typography.fontFamily, size: 11 } as const;

  const cartesian = (stacked = false): ChartOptions<'bar'> => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip },
    scales: {
      x: {
        stacked,
        grid: { display: false },
        border: { display: false },
        ticks: { color: text, font },
      },
      y: {
        stacked,
        beginAtZero: true,
        grid: { color: grid },
        border: { display: false },
        ticks: { color: text, font, precision: 0 },
      },
    },
  });

  const trendOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      tooltip,
      legend: {
        align: 'end',
        labels: { color: text, boxWidth: 8, boxHeight: 8, usePointStyle: true, font },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: text, font, maxTicksLimit: 7, maxRotation: 0 },
      },
      y: {
        beginAtZero: true,
        grid: { color: grid },
        border: { display: false },
        ticks: { color: text, font, precision: 0 },
      },
    },
  };

  const statusItems = TASK_STATUSES.map((status) => ({
    label: STATUS_META[status].label,
    color: STATUS_META[status].color,
    value: stats.byStatus[status],
  }));

  const workload = stats.workload;

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', lg: 'repeat(12, minmax(0, 1fr))' },
      }}
    >
      <ChartCard title="Throughput" subtitle="Tasks created vs. completed, last 14 days" span={8}>
        <Box sx={{ height: 248 }}>
          <Line
            role="img"
            aria-label="Line chart of tasks created and completed per day over the last 14 days"
            options={trendOptions}
            data={{
              labels: stats.trend.map((point) => point.label),
              datasets: [
                {
                  label: 'Created',
                  data: stats.trend.map((point) => point.created),
                  borderColor: theme.palette.text.disabled,
                  backgroundColor: 'transparent',
                  borderDash: [4, 4],
                  borderWidth: 1.5,
                  tension: 0.35,
                  pointRadius: 0,
                  pointHoverRadius: 4,
                },
                {
                  label: 'Completed',
                  data: stats.trend.map((point) => point.completed),
                  borderColor: primary,
                  backgroundColor: `${primary}22`,
                  borderWidth: 2,
                  fill: true,
                  tension: 0.35,
                  pointRadius: 0,
                  pointHoverRadius: 4,
                },
              ],
            }}
          />
        </Box>
      </ChartCard>

      <ChartCard title="Status" subtitle="Where work stands right now" span={4}>
        <Box sx={{ height: 150, position: 'relative' }}>
          <Doughnut
            role="img"
            aria-label="Doughnut chart of tasks by status"
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: '72%',
              plugins: { legend: { display: false }, tooltip },
            }}
            data={{
              labels: statusItems.map((item) => item.label),
              datasets: [
                {
                  data: statusItems.map((item) => item.value),
                  backgroundColor: statusItems.map((item) => item.color),
                  borderColor: surface,
                  borderWidth: 3,
                  hoverOffset: 4,
                },
              ],
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
              textAlign: 'center',
            }}
          >
            <Box>
              <Typography sx={{ fontSize: 24, fontWeight: 650, lineHeight: 1 }}>
                {stats.total}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                tasks
              </Typography>
            </Box>
          </Box>
        </Box>
        <Legend2 items={statusItems} />
      </ChartCard>

      <ChartCard title="Priority mix" subtitle="Open and closed work by urgency" span={5}>
        <Box sx={{ height: 220 }}>
          <Bar
            role="img"
            aria-label="Bar chart of tasks by priority"
            options={cartesian()}
            data={{
              labels: TASK_PRIORITIES.map((priority) => PRIORITY_META[priority].label),
              datasets: [
                {
                  data: TASK_PRIORITIES.map((priority) => stats.byPriority[priority]),
                  backgroundColor: TASK_PRIORITIES.map((priority) => PRIORITY_META[priority].color),
                  borderRadius: 6,
                  maxBarThickness: 44,
                },
              ],
            }}
          />
        </Box>
      </ChartCard>

      <ChartCard title="Team productivity" subtitle="Open vs. completed tasks per person" span={7}>
        <Box sx={{ height: 220 }}>
          <Bar
            role="img"
            aria-label="Stacked bar chart of open and completed tasks per team member"
            options={{
              ...cartesian(true),
              plugins: {
                tooltip,
                legend: {
                  align: 'end',
                  labels: { color: text, boxWidth: 8, boxHeight: 8, usePointStyle: true, font },
                },
              },
            }}
            data={{
              labels: workload.map((entry) => entry.name),
              datasets: [
                {
                  label: 'Completed',
                  data: workload.map((entry) => entry.completed),
                  backgroundColor: theme.palette.success.main,
                  borderRadius: 4,
                  maxBarThickness: 36,
                },
                {
                  label: 'Open',
                  data: workload.map((entry) => entry.open),
                  backgroundColor: primary,
                  borderRadius: 4,
                  maxBarThickness: 36,
                },
              ],
            }}
          />
        </Box>
      </ChartCard>
    </Box>
  );
};
