import styled from "styled-components";
import { developerJourney, twoWorlds } from "../content/about";
import { useCameraView } from "../stores/cameraView";
import { palette, pixelFont, PushButton } from "./retro";

// Two Worlds is read from further away, framed with the Cristo: bigger type.
const Page = styled.article`
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  padding: 28px 44px;
  box-sizing: border-box;
  background: #f4efe2;
  color: ${palette.ink};

  h1 {
    margin: 0;
    font: 600 34px ${pixelFont};
    color: ${palette.title};
  }

  p {
    margin: 0;
    font:
      400 ${({ $far }) => ($far ? 25 : 19)}px / 1.5 "Inter",
      sans-serif;
  }

  footer {
    margin-top: auto;
    display: flex;
    justify-content: flex-end;
  }
`;

// The right monitor: the Developer Journey, and Two Worlds next to the
// Cristo on the desk.
const AboutDocument = () => {
  const view = useCameraView((s) => s.view);
  const setView = useCameraView((s) => s.setView);
  const showTwoWorlds = view === "twoWorlds";
  const { title, paragraphs } = showTwoWorlds ? twoWorlds : developerJourney;

  return (
    <Page $far={showTwoWorlds}>
      <h1>{title}</h1>
      {paragraphs.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <footer>
        {showTwoWorlds ? (
          <PushButton type="button" onClick={() => setView("text")}>
            ← Developer Journey
          </PushButton>
        ) : (
          <PushButton type="button" onClick={() => setView("twoWorlds")}>
            Two Worlds →
          </PushButton>
        )}
      </footer>
    </Page>
  );
};

export default AboutDocument;
