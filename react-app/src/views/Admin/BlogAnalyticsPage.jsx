'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchBlogAnalytics, getStoredPassword } from '../../lib/blogApi.js';
import { useAdminAuth } from './adminAuth.js';
import './Admin.css';

const acollalogo = '/logo.webp';
const RANGE_OPTIONS = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];
const numberFormatter = new Intl.NumberFormat('en-IN');

function formatNumber(value) {
  return numberFormatter.format(Number(value) || 0);
}

function formatPercent(value) {
  return `${(Number(value) || 0).toFixed(1)}%`;
}

function parseDateKey(key) {
  if (!key) return null;
  const date = new Date(`${key}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatFullDate(key) {
  const date = parseDateKey(key);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatChartLabel(key, compact) {
  const date = parseDateKey(key);
  if (!date) return '';
  return new Intl.DateTimeFormat('en-IN', {
    ...(compact ? { weekday: 'short' } : { day: 'numeric', month: 'short' }),
    timeZone: 'UTC',
  }).format(date);
}

function formatPublishedDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

function statusLabel(status) {
  if (status === 'published') return 'Published';
  if (status === 'removed') return 'Removed';
  return 'Draft';
}

function statusIcon(status) {
  if (status === 'published') return 'fa-circle-check';
  if (status === 'removed') return 'fa-trash-can';
  return 'fa-pen';
}

export default function BlogAnalyticsPage() {
  const { logout } = useAdminAuth();
  const [days, setDays] = useState(30);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchBlogAnalytics(days, getStoredPassword())
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message || 'Could not load blog analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days, reloadKey, logout]);

  const changeRange = (nextDays) => {
    if (nextDays === days) return;
    setDays(nextDays);
    setLoading(true);
    setError('');
  };

  const refresh = () => {
    setReloadKey((value) => value + 1);
    setLoading(true);
    setError('');
  };

  const rows = data?.rows || [];
  const trend = data?.trend || [];
  const totals = data?.totals || { views: 0, clicks: 0, clickRate: 0, activePosts: 0 };
  const hasActivity = totals.views > 0 || totals.clicks > 0;
  const chartMax = Math.max(1, ...trend.map((point) => Math.max(point.views, point.clicks)));
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <Link href="/" className="admin-brand" aria-label="A Collab Media home">
            <img src={acollalogo} alt="A Collab Media logo" />
            <span>Blog Analytics</span>
          </Link>
          <div className="admin-topbar-actions">
            <Link href="/admin/blog" className="admin-btn admin-btn--ghost">
              <i className="fas fa-arrow-left" aria-hidden="true"></i> All Posts
            </Link>
            <Link href="/admin/blog/new" className="admin-btn admin-btn--primary">
              <i className="fas fa-plus" aria-hidden="true"></i> New Post
            </Link>
            <Link href="/blog" className="admin-btn admin-btn--ghost" target="_blank" rel="noopener noreferrer">
              <i className="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> View Blog
            </Link>
            <button type="button" className="admin-btn admin-btn--ghost" onClick={logout}>
              <i className="fas fa-right-from-bracket" aria-hidden="true"></i> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main admin-main--analytics">
        <div className="admin-page-head admin-page-head--analytics">
          <div>
            <span className="admin-kicker">Blog Dashboard</span>
            <h1>Views &amp; clicks</h1>
            <p>See which articles bring readers in and how many readers click through to them.</p>
          </div>
          <div className="admin-analytics-controls">
            <div className="admin-range" role="group" aria-label="Analytics date range">
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.days}
                  type="button"
                  className={`admin-range-btn${days === option.days ? ' is-active' : ''}`}
                  aria-pressed={days === option.days}
                  onClick={() => changeRange(option.days)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={refresh}
              disabled={loading}
            >
              <i className={`fas fa-rotate${loading ? ' fa-spin' : ''}`} aria-hidden="true"></i> Refresh
            </button>
          </div>
        </div>

        {error && !data ? (
          <section className="admin-panel">
            <div className="admin-empty">
              <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
              <h2>Could not load analytics</h2>
              <p>{error}</p>
              <button
                type="button"
                className="admin-btn admin-btn--primary"
                onClick={refresh}
              >
                Try again
              </button>
            </div>
          </section>
        ) : loading && !data ? (
          <div className="admin-loading admin-loading--page">
            <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> Loading analytics…
          </div>
        ) : data ? (
          <>
            {error && (
              <div className="admin-alert admin-alert--error" role="alert">
                <i className="fas fa-circle-exclamation" aria-hidden="true"></i> {error}
              </div>
            )}

            <section className="admin-stats" aria-label="Blog analytics totals">
              <div className="admin-stat">
                <span className="admin-stat-icon admin-stat-icon--blue"><i className="fas fa-eye" aria-hidden="true"></i></span>
                <div><strong>{formatNumber(totals.views)}</strong><span>Article views</span></div>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-icon admin-stat-icon--green"><i className="fas fa-arrow-pointer" aria-hidden="true"></i></span>
                <div><strong>{formatNumber(totals.clicks)}</strong><span>Blog link clicks</span></div>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-icon admin-stat-icon--violet"><i className="fas fa-percent" aria-hidden="true"></i></span>
                <div><strong>{formatPercent(totals.clickRate)}</strong><span>Clicks per view</span></div>
              </div>
              <div className="admin-stat">
                <span className="admin-stat-icon admin-stat-icon--amber"><i className="fas fa-chart-line" aria-hidden="true"></i></span>
                <div><strong>{formatNumber(totals.activePosts)}</strong><span>Posts with activity</span></div>
              </div>
            </section>

            <section className="admin-panel admin-chart-panel" aria-label="Daily views and clicks">
              <div className="admin-chart-head">
                <div>
                  <h2>Daily activity</h2>
                  <p>{formatFullDate(data.startDate)} – {formatFullDate(data.endDate)}</p>
                </div>
                <div className="admin-chart-legend" aria-hidden="true">
                  <span><i className="admin-legend-dot admin-legend-dot--views"></i> Views</span>
                  <span><i className="admin-legend-dot admin-legend-dot--clicks"></i> Clicks</span>
                </div>
              </div>

              {hasActivity ? (
                <div className="admin-chart-scroll">
                  <div
                    className={`admin-chart-bars${trend.length > 31 ? ' is-dense' : ''}`}
                    style={{ '--chart-cols': trend.length }}
                  >
                    {trend.map((point, index) => {
                      const viewsHeight = point.views ? Math.max(4, Math.round((point.views / chartMax) * 100)) : 0;
                      const clicksHeight = point.clicks ? Math.max(4, Math.round((point.clicks / chartMax) * 100)) : 0;
                      const showLabel = index % labelEvery === 0 || index === trend.length - 1;
                      return (
                        <div
                          className="admin-chart-day"
                          key={point.date}
                          title={`${formatFullDate(point.date)}: ${formatNumber(point.views)} views, ${formatNumber(point.clicks)} clicks`}
                        >
                          <div className="admin-chart-pair">
                            <span
                              className="admin-chart-bar admin-chart-bar--views"
                              style={{ height: `${viewsHeight}%` }}
                              aria-label={`${formatFullDate(point.date)}: ${formatNumber(point.views)} views`}
                              role="img"
                            />
                            <span
                              className="admin-chart-bar admin-chart-bar--clicks"
                              style={{ height: `${clicksHeight}%` }}
                              aria-label={`${formatFullDate(point.date)}: ${formatNumber(point.clicks)} clicks`}
                              role="img"
                            />
                          </div>
                          <span className="admin-chart-label">
                            {showLabel ? formatChartLabel(point.date, days <= 7) : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="admin-analytics-empty-note">
                  <i className="fas fa-chart-column" aria-hidden="true"></i>
                  <div>
                    <strong>No views or clicks in this period yet.</strong>
                    <p>Tracking starts automatically as soon as readers open an article or click a blog link. Check back after your next share.</p>
                  </div>
                </div>
              )}
            </section>

            <section className="admin-panel admin-analytics-panel" aria-label="Post performance">
              <div className="admin-analytics-panel-head">
                <div>
                  <h2>Post performance</h2>
                  <p>
                    Views count once per article in a browser session. Clicks count taps on article links in the blog listing and related sections.
                  </p>
                </div>
              </div>

              {rows.length === 0 ? (
                <div className="admin-empty">
                  <i className="fas fa-newspaper" aria-hidden="true"></i>
                  <h2>No blog posts yet</h2>
                  <p>Publish your first article to start collecting view and click analytics.</p>
                  <Link href="/admin/blog/new" className="admin-btn admin-btn--primary">
                    <i className="fas fa-plus" aria-hidden="true"></i> Create first post
                  </Link>
                </div>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table admin-analytics-table">
                    <thead>
                      <tr>
                        <th>Post</th>
                        <th>Status</th>
                        <th>Published</th>
                        <th>Views</th>
                        <th>Clicks</th>
                        <th>Clicks / view</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row._id} className={row.views || row.clicks ? '' : 'admin-analytics-row--quiet'}>
                          <td>
                            <div className="admin-post-info">
                              {row.status === 'removed' ? (
                                <span className="admin-post-title">{row.title}</span>
                              ) : (
                                <Link href={`/admin/blog/edit/${row._id}`} className="admin-post-title">
                                  {row.title}
                                </Link>
                              )}
                              <span className="admin-post-slug">/blog/{row.slug}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`admin-status admin-status--${row.status}`}>
                              <i className={`fas ${statusIcon(row.status)}`} aria-hidden="true"></i>
                              {statusLabel(row.status)}
                            </span>
                          </td>
                          <td>{row.publishedAt ? formatPublishedDate(row.publishedAt) : <span className="admin-muted">—</span>}</td>
                          <td className="admin-table-number">{formatNumber(row.views)}</td>
                          <td className="admin-table-number">{formatNumber(row.clicks)}</td>
                          <td>
                            <span className={`admin-rate-badge${row.clickRate >= 50 ? ' is-high' : row.clickRate > 0 ? ' is-mid' : ''}`}>
                              {formatPercent(row.clickRate)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
