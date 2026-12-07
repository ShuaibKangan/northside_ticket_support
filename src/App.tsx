import './App.css'
import * as React from 'react';
import * as Mui from '@mui/material';

import Header from './components/header';
import Footer from './components/footer';


function App(){

  const organisationName: string = "Nortside Training Center";
  const subtitle: string = "I.T Support Tickets";
  const createTicketLink: string = "https://www.ebgames.com.au/search?category=gaming&subcategory=gaming-video-game&attributes=platform%3Anintendo-wii"
  const ExistingTicketLink: string = "https://au.webuy.com/search?categoryIds=795&categoryName=Wii%20Software"
  const copyrightnote: string = "Northside Training Center. All rights reserved."

  return (
    <>

      <Header title={organisationName} subtitle={subtitle} />
      
      <main>
        <Mui.Button className='CreateTicketButton' variant='contained' href={createTicketLink}>
          create New Ticket
        </Mui.Button>
        <br />
        <Mui.Button className='ExistingTicketButton' variant='outlined' href={ExistingTicketLink}>
          Existing Tickets
        </Mui.Button>


      </main>

      <Footer orgname={organisationName} year={new Date().getFullYear()} copyright={copyrightnote}/>
    </>
  );
}

export default App;