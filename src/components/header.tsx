import * as Mui from "@mui/material";

interface HeaderProps {
    title: string;
    subtitle: string;
}   

function Header(props: HeaderProps) {
    return (
        <>
            <header className="homeheader">
                <Mui.Typography variant="h4" component="h1">
                    {props.title}
                </Mui.Typography>
                    
                <Mui.Typography>
                    {props.subtitle}
                </Mui.Typography>
            </header>
        </>
    );
}

export default Header;