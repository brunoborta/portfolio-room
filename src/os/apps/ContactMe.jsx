import styled from "styled-components";
import Form from "../../components/UI/Form";
import { palette, pixelFont } from "../retro";

const LINKS = [
  { label: "GitHub", href: "https://github.com/brunoborta" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/brunobortagaray/" },
];

const Layout = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
  padding: 14px 16px;
  overflow: auto;
  background: ${palette.face};
  font-family: ${pixelFont};
  color: ${palette.ink};

  h2 {
    margin: 0;
    font-size: 22px;
  }

  nav {
    display: flex;
    gap: 18px;
    font-size: 17px;
  }

  a {
    color: ${palette.title};
  }
`;

// contact-me.exe: what every arrow on the wallpaper points at.
const ContactMe = () => (
  <Layout>
    <h2>You found it! Say hi :)</h2>
    <Form />
    <nav aria-label="Elsewhere">
      {LINKS.map(({ label, href }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      ))}
    </nav>
  </Layout>
);

export default ContactMe;
