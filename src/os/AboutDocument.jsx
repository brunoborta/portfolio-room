import styled from "styled-components";
import { developerJourney, twoWorlds } from "../content/about";
import { useCameraView } from "../stores/cameraView";
import { pixelFont } from "./retro";

// Two Worlds is read from further away, framed with the Cristo: bigger type,
// kept when zoomed in so the page reads the same.
const Page = styled.article`
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  padding: 28px 44px;
  box-sizing: border-box;
  background: var(--color-screen-paper);
  color: var(--color-screen-ink);

  h1 {
    margin: 0;
    font: 600 34px ${pixelFont};
    color: var(--color-screen-heading);
  }

  p {
    margin: 0;
    font:
      400 ${({ $far }) => ($far ? 25 : 19)}px / 1.5 "Inter",
      sans-serif;
  }
`;

// The right monitor: the Developer Journey, and Two Worlds next to the
// Cristo on the desk (read from afar, or zoomed in on the monitor).
const AboutDocument = () => {
  const view = useCameraView((s) => s.view);
  const showTwoWorlds = view === "twoWorlds" || view === "twoWorldsText";
  const { title, paragraphs } = showTwoWorlds ? twoWorlds : developerJourney;

  return (
    <Page $far={showTwoWorlds}>
      <h1>{title}</h1>
      {paragraphs.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </Page>
  );
};

export default AboutDocument;
