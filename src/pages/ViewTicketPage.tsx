import * as Mui from '@mui/material';
import {useParams, Link} from 'react-router';

function ViewTicketPage() {
  const { id } = useParams();

  return (
    <>
      <Mui.Typography variant="h4" component="h2">
        Support Ticket #{id}
      </Mui.Typography>

      <Mui.Typography>
        Support tickets over here.
      </Mui.Typography>

      <Mui.Button variant="contained" component={Link} to={`/tickets/edit/${id}`}>
        Edit Ticket?
      </Mui.Button>

      <Mui.Button variant = "outlined" component={Link} to="/">
        return Home
      </Mui.Button>
    </>
  )
}

export default ViewTicketPage;
