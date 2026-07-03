import { useState } from 'react';
import Login from './pages/Login';
import Inventory from './pages/Inventory';

function App() {
  const [loggedIn, setLoggedIn] = useState(!!sessionStorage.getItem('token'));

  if (!loggedIn) {
    return <Login onLoginSuccess={() => setLoggedIn(true)} />;
  }

  return <Inventory />;
}

export default App;