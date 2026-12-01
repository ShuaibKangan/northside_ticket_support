import './Homepage.css';
import * as Mui from '@mui/material';
import * as Reactor from 'react-router';

function Homepage() {

  const organisationName: string = "Northside Training Center";

  return (
    <main>
      <Mui.Typography className="OrgName" variant="h4" component="h1">
    {organisationName}
      </Mui.Typography>

      <Mui.Typography variant="h5" component="h2">
        I.T Support Tickets
      </Mui.Typography>

      <Mui.Button
        className="CreateTicketButton" variant="contained" component={Reactor.Link} to="/create-ticket">
        Create New Ticket
      </Mui.Button>

      <Mui.Button
        className="ExistingTicketButton" variant="outlined" component={Reactor.Link} to="/existing-tickets">
        Existing Tickets
      </Mui.Button>
    </main>
  );
}

export default Homepage;