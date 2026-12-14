import './HomePage.css';
import * as Mui from '@mui/material';
import { Link } from 'react-router';

function HomePage() {
  return (
    <div className="HomePage">

      <Mui.Button
        className="CreateNewTicket"
        variant="contained"
        component={Link}
        to="/tickets/create"
      >
        Create New Support Ticket
      </Mui.Button>

      <Mui.Button
        className="ViewExistingTickets"
        variant="outlined"
        component={Link}
        to="/tickets"
      >
        View Existing Support Tickets
      </Mui.Button>

    </div>
  );
}

export default HomePage;