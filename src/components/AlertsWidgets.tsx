import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { fetchAlerts } from '../features/alerts/alertsSlice';

export default function AlertsWidget() {
  const dispatch = useAppDispatch();
  const { list } = useAppSelector((state) => state.alert);

  useEffect(() => {
    dispatch(fetchAlerts());
  }, [dispatch]);

  return (
    <div>
      <h3>Alerts</h3>

      {list.slice(0, 5).map((alert) => (
        <div key={alert.id}>
          {alert.message}
        </div>
      ))}
    </div>
  );
}
