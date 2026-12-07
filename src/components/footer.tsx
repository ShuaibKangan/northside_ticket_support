
interface FooterProps {
    orgname: string;
    copyright: string;
    year: number;
}

function Footer(props: FooterProps) {
    return (
        <footer className="Footer">  
                <p>
                    {props.orgname} &copy; {props.year} {props.copyright}    
                </p>
        </footer>
    );
}
export default Footer;