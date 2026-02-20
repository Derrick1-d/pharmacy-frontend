import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchAlerts } from '../features/alerts/alertsSlice';

export default function Alerts() {
  const dispatch = useAppDispatch();
  const { list, loading } = useAppSelector((state) => state.alerts);

  useEffect(() => {
    dispatch(fetchAlerts());
  }, [dispatch]);

  return (
    <>
      <h1>System Alerts</h1>

      {loading ? (
        <p>Loading alerts...</p>
      ) : list.length === 0 ? (
        <p>No alerts 🎉</p>
      ) : (
        <ul>
          {list.map((alert) => (
            <li key={alert.id} style={{ marginBottom: 10 }}>
              <strong>{alert.type}</strong> — {alert.message}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
