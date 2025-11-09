import React, { useState } from 'react';
import './App.css';

function App() {
  const [trackingId, setTrackingId] = useState('');
  const [packageData, setPackageData] = useState(null);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');
  const [notification, setNotification] = useState('');

  const fetchPackage = async () => {
    setPackageData(null);
    setError('');
    setValidationError('');
    setNotification('');

    // Client-side validation
    if (!trackingId.startsWith('MARS-')) {
      setValidationError('Tracking ID must start with "MARS-"');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/package/${trackingId}`);
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to fetch package data');
      }
      const data = await response.json();
      setPackageData(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNotifyOnArrival = () => {
    if (packageData && packageData.status === 'Landed') {
      setNotification(`Notification: Package ${trackingId} has arrived!`);
    } else {
      setNotification('Notification: Package is not yet landed.');
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Landed':
        return 'status-landed';
      case 'In Transit':
        return 'status-in-transit';
      case 'Delayed':
        return 'status-delayed';
      default:
        return '';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Terra-Ship Logistics</h1>
        <h2>Interplanetary Package Delivery Tracker</h2>
      </header>
      <div className="tracker-container">
        <input
          type="text"
          placeholder="Enter Tracking ID (e.g., MARS-1234)"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          className="tracking-input"
        />
        <button onClick={fetchPackage} className="track-button">Track Package</button>

        {validationError && <p className="error-message">{validationError}</p>}
        {error && <p className="error-message">{error}</p>}

        {packageData && (
          <div className="package-details">
            <h3>Package Details for: {trackingId}</h3>
            <p>Status: <span className={`status-indicator ${getStatusClass(packageData.status)}`}>{packageData.status}</span></p>
            <p>Manifest: {packageData.details}</p>
            <button onClick={handleNotifyOnArrival} className="notify-button">Notify on Arrival</button>
            {notification && <p className="notification-message">{notification}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;