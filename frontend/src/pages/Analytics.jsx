import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartCard from '../components/ChartCard';
import { analyticsAPI } from '../services/api';
import { useChartColors } from '../hooks/useChartColors';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const chart = useChartColors();

  useEffect(() => {
    let isMounted = true;
    const fetchAnalytics = async () => {
      try {
        const data = await analyticsAPI.get();
        if (isMounted) {
          setAnalytics(data);
        }
      } catch (error) {
        console.error('Error loading analytics:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      isMounted = false;
    };
  }, []);

  // Single-accent tints for multi-series charts — theme-aware via CSS vars
  const ACCENT_TINTS = [chart['chart-1'], chart['chart-2'], chart['chart-3'], chart['chart-4']];

  if (loading) {
    return <div className="loading-container"><div className="spinner" /><p>Loading analytics...</p></div>;
  }

  return (
    <div className="page-layout">
      <div className="page-content">
        <div className="page-header">
          <h1>Analytics</h1>
          <p>Detailed insights into your study patterns and performance</p>
        </div>

        <div className="analytics-stats">
          <div className="stat-item">
            <span className="stat-label">Total Study Time</span>
            <span className="stat-value">{analytics?.totalStudyTime || 0}h</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Average Daily Study</span>
            <span className="stat-value">{analytics?.averageDailyStudyTime || 0}h</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Sessions</span>
            <span className="stat-value">{analytics?.totalSessions || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Most Studied Topic</span>
            <span className="stat-value">{analytics?.mostStudiedTopic || 'N/A'}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Goal Completion</span>
            <span className="stat-value">{analytics?.goalCompletionPercentage || 0}%</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Focus Score</span>
            <span className="stat-value">{analytics?.focusScore || 0}/100</span>
          </div>
        </div>

        <div className="analytics-charts">
          <div className="analytics-chart">
            <ChartCard title="Daily Study Hours (Last 7 Days)">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.dailyStudyHours?.map((h, i) => ({ name: `Day ${i + 1}`, hours: h })) || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart['chart-grid']} />
                  <XAxis dataKey="name" tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <YAxis tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <Tooltip />
                  <Bar dataKey="hours" fill={chart['chart-1']} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="analytics-chart">
            <ChartCard title="Weekly Study Hours">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analytics?.weeklyStudyHours?.map((h, i) => ({ name: `Week ${i + 1}`, hours: h })) || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart['chart-grid']} />
                  <XAxis dataKey="name" tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <YAxis tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="hours" stroke={chart['chart-1']} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="analytics-chart">
            <ChartCard title="Monthly Study Hours">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.monthlyStudyHours?.map((h, i) => ({ name: `Month ${i + 1}`, hours: h })) || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart['chart-grid']} />
                  <XAxis dataKey="name" tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <YAxis tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <Tooltip />
                  <Bar dataKey="hours" fill={chart['chart-2']} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="analytics-chart">
            <ChartCard title="Topic Distribution">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics?.topicDistribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill={chart['chart-1']}
                    dataKey="value"
                  >
                    {(analytics?.topicDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={ACCENT_TINTS[index % ACCENT_TINTS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="analytics-chart full-width">
            <ChartCard title="Goal Completion Over Time">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics?.goalCompletion || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chart['chart-grid']} />
                  <XAxis dataKey="name" tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <YAxis tick={{ fill: chart['chart-text'], fontSize: 12 }} stroke={chart['chart-grid']} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" fill={chart['chart-success']} name="Completed" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="total" fill={chart['chart-4']} name="Total" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
