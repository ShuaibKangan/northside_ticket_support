import './CreateTicketPage.css';
import * as Mui from '@mui/material';
import {Link} from 'react-router';
import {useState} from 'react';
import type { FormEvent } from 'react';

interface TicketFormData {
  firstName: string;
  lastName: string;
  department: string;
  email: string;
  issueType: string;
  issue: string;

}
function CreateTicketPage() {

  const [firstName, setFirstName] = useState<string>("")
  const [lastName, setLastName] = useState<string>("")
  const [department, setDepartment] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [issueType, setIssueType] = useState<string>("")
  const [issue, setIssue] = useState<string>("")
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [successOpen, setSuccessOpen] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");


  const issueTypes: string[] = [
    "Hardware",
    "Software",
    "Network",
    "Other"
  ]

  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (!firstName.trim() ||
    !lastName.trim() ||
    !department.trim() ||
    !email.trim() ||
    !issueType.trim() ||
    !issue.trim()) {
      setErrorMessage("Woah slow down there partner, you forgot somethin.");
      return;
    }

    setErrorMessage("");
    setDialogOpen(true);

    
    const ticket: TicketFormData = {
      firstName,
      lastName,
      department,
      email,
      issueType,
      issue,
    };

    console.log(ticket);
  }

  function confirmSubmit() {

    const ticket: TicketFormData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      department: department.trim(),
      email: email.trim(),
      issueType,
      issue: issue.trim()
    };
  }
  
  return (
    <form className="CreateTicketPage" onSubmit={handleSubmit}>


      <Mui.Typography variant="h4" component="h2">
        Create Support Ticket
      </Mui.Typography>

      <Mui.TextField 
      className="TicketInputFirstName" 
      label="First Name" 
      value={firstName} 
      onChange={(event) => setFirstName(event.target.value)}
      variant="outlined" 
      required />

      <Mui.TextField
      className="TicketInputLastName"
      label="Last Name"
      value={lastName}
      onChange={(event) => setLastName(event.target.value)}
      variant="outlined"
      required />

      <Mui.TextField
      className="TicketInputDepartment"
      label="Department"
      value={department}
      onChange={(event) => setDepartment(event.target.value)}
      variant="outlined"
      required />

      <Mui.TextField
      className="TicketInputEmail"
      label="Email"
      type="email"
      value={email}
      onChange={(event) => setEmail(event.target.value)}
      variant="outlined"
      required />

      <Mui.TextField
      className="TicketInputIssueType"
      label="Issue Type"
      value={issueType}
      onChange={(event) => setIssueType(event.target.value)}
      variant="outlined"
      select
      required 
      >

      {issueTypes.map((type) => ( <Mui.MenuItem key={type} value={type}> {type} </Mui.MenuItem> ))}

      </Mui.TextField>

      <Mui.TextField
      className="TicketInputIssue"
      label="Describe the issue you're having."
      value={issue}
      multiline
      rows={10}
      onChange={(event) => setIssue(event.target.value)}
      variant="outlined"
      required />

      {errorMessage && (
        <Mui.Alert severity="error">
          {errorMessage}
        </Mui.Alert>
      )}

      <Mui.Button className="submitButton" variant="contained" type="submit">
        Submit help request
      </Mui.Button>
      


      <Mui.Button variant="outlined" component={Link} to="/">
      Return Home 
      </Mui.Button>


    <Mui.Dialog
    open={dialogOpen}
    onClose={() => setDialogOpen(false)}
    aria-labelledby="Confirm-ticket-title"
    > 
      <Mui.DialogTitle id="confirm-ticket-title">
        Confirm Support Ticket
        </Mui.DialogTitle>

      <Mui.DialogContent> 
        <Mui.DialogContentText>
          Are you sure you want to submit that there support ticket?
        </Mui.DialogContentText>
      </Mui.DialogContent>

      <Mui.DialogActions>

        <Mui.Button className="ButtonConfirmsYes" type="button" variant="outlined" onClick={() => setDialogOpen(false)}>
          No, I submit to no one!
          </Mui.Button>

        <Mui.Button className="ButtonConfirmsNo" type="button" variant="contained" onClick={confirmSubmit}>
          Yessir~ Submit!
        </Mui.Button>
      </Mui.DialogActions>
    </Mui.Dialog>
    
    <Mui.Snackbar
      open={successOpen}
      autoHideDuration={5000}
      onClose={() => setSuccessOpen(false)}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "center"
      }}>

      <Mui.Alert severity="success" variant="filled" onClose={() => setSuccessOpen(false)} >
        Ticket confirmed Cowboy. Database connection pending.
      </Mui.Alert>
    </Mui.Snackbar>

    </form>
  );
}

export default CreateTicketPage;