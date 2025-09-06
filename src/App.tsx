import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import UserSelection from './pages/UserSelection';
import CreateGroup from './pages/CreateGroup';
import GroupDetails from './pages/GroupDetails';
import AddExpense from './pages/AddExpense';
import JoinGroup from './pages/JoinGroup'; // Import JoinGroup

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<UserSelection />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/groups/new" element={<CreateGroup />} />
          <Route path="/groups/:groupId" element={<GroupDetails />} />
          <Route path="/groups/:groupId/expenses/new" element={<AddExpense />} />
          <Route path="/join-group/:groupId" element={<JoinGroup />} /> {/* New route for joining groups */}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
