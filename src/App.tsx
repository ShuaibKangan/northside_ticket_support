import './App.css'
import * as React from 'react';
import * as Mui from '@mui/material';


function App(){

  const organisationName: string = "Nortside Training Center";
  const createTicketLink: string = "https://www.ebgames.com.au/search?category=gaming&subcategory=gaming-video-game&attributes=platform%3Anintendo-wii"
  const ExistingTicketLink: string = "https://au.webuy.com/search?categoryIds=795&categoryName=Wii%20Software"


  return (
    <>
      <main>
        <Mui.Typography className='OrgName' variant='h4' component='a' href="/"> 
          {organisationName}
          </Mui.Typography>
    
        <Mui.Typography variant='h5'>
          I.T Support Tickets 
        </Mui.Typography>

        <Mui.Button className='CreateTicketButton' variant='contained' href={createTicketLink}>
          create New Ticket
        </Mui.Button>
        <br />
        <Mui.Button className='ExistingTicketButton' variant='outlined' href={ExistingTicketLink}>
          Existing Tickets
        </Mui.Button>


      </main>
    </>
  );
}

export default App;