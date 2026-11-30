import { Typography, Button} from '@mui/material';

function App(){

  const organisationName: string = "Nortside Training Center";

  return (
    <main>
      <Typography variant='h4' component='h1'> 
        {organisationName}
        </Typography>
    
      <Typography variant='h5'>
        I.T Support Tickets 
      </Typography>

      <Button variant='contained'>
        create New Ticket
      </Button>

    </main>
  );
}

export default App;