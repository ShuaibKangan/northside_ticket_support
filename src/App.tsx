
import './App.css';

import { Routes, Route } from 'react-router';

import Header from './components/Header';
import Footer from './components/Footer';

import HomePage from './pages/HomePage';
import CreateTicketPage from './pages/CreateTicketPage';
import ViewTicketsPage from './pages/ViewTicketPage';
import EditTicketsPage from './pages/EditTicketPage';
import TicketListPage from './pages/TicketListPage';

function App() {
  return (
    <>
      <Header
        title="Northside Training Centre"
        subtitle="IT Support Tickets"
      />

      <main>
        <Routes>

          <Route
            path="/"
            element={<HomePage />}
          />

          <Route
            path="/tickets"
            element={<TicketListPage />}
          />

          <Route
            path="/tickets/create"
            element={<CreateTicketPage />}
          />

          <Route
            path="/tickets/:id"
            element={<ViewTicketsPage />}
          />

          <Route
            path="/tickets/:id/edit"
            element={<EditTicketsPage />}
          />

        </Routes>
      </main>

      <Footer
        orgname="Northside Training Centre"
        copyright="All rights reserved."
        year={2026}
      />
    </>
  );
}

export default App;
