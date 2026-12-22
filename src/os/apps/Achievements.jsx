import { useState } from "react";
import styled from "styled-components";
import EggIcon from "../../eggs/EggIcon";
import { EGGS, eggById } from "../../eggs/eggs";
import { useEggs } from "../../eggs/eggStore";
import { resetEggs } from "../../eggs/resetEggs";
import { PushButton, Well, palette, pixelFont, raised, sunken } from "../retro";

// Each rarity's color, from grey for the easiest to purple for the hardest.
const RARITY_COLOR = {
  Common: "#5F5F6B",
  Uncommon: "#2F7D32",
  Rare: "#2D5BD9",
  Epic: "#7B2FBE",
};

// The artist is playlist.xls's riddle, so it shows once matched there. The
// last achievement is that riddle solved: its own artist comes with it.
const artistKnown = (egg, answers) =>
  egg.id === "playlist" || answers[egg.id] === egg.artist;

const progressText = (found, total) =>
  found === total
    ? `All ${total} found!`
    : `${found} of ${total} found, ${total - found} to go`;

// achievements.exe: every achievement found so far, in the order it was
// found, with what it took and how rare it is. The ones not found yet
// don't show; the bar on top says how many there are left.
const Achievements = () => {
  const found = useEggs((s) => s.found);
  const answers = useEggs((s) => s.answers);
  const [confirming, setConfirming] = useState(false);

  return (
    <Layout>
      <Top>
        <Progress>
          <span>{progressText(found.length, EGGS.length)}</span>
          <Bar
            role="progressbar"
            aria-label="Achievements found"
            aria-valuenow={found.length}
            aria-valuemin={0}
            aria-valuemax={EGGS.length}
          >
            <Fill style={{ width: `${(found.length / EGGS.length) * 100}%` }} />
          </Bar>
        </Progress>
        <PushButton type="button" onClick={() => setConfirming(true)}>
          Reset
        </PushButton>
      </Top>
      <Frame>
        {found.length === 0 && (
          <Empty>None yet. The room is full of them: keep clicking.</Empty>
        )}
        <List>
          {found.map((id) => {
            const egg = eggById[id];
            return (
              <Item key={id}>
                <Picture>
                  <EggIcon id={id} size={40} />
                </Picture>
                <Text>
                  <h3>{egg.song}</h3>
                  <Artist>
                    {artistKnown(egg, answers) ? egg.artist : "???"}
                  </Artist>
                  <p>{egg.how}</p>
                </Text>
                <Rarity $color={RARITY_COLOR[egg.rarity]}>{egg.rarity}</Rarity>
              </Item>
            );
          })}
        </List>
      </Frame>
      {confirming && (
        <Backdrop>
          <Dialog role="alertdialog" aria-labelledby="reset-question">
            <p id="reset-question">
              Reset every achievement? You will have to find them all again.
            </p>
            <Buttons>
              <PushButton
                type="button"
                onClick={() => {
                  resetEggs();
                  setConfirming(false);
                }}
              >
                Yes
              </PushButton>
              <PushButton type="button" onClick={() => setConfirming(false)}>
                No
              </PushButton>
            </Buttons>
          </Dialog>
        </Backdrop>
      )}
    </Layout>
  );
};

export default Achievements;

const Layout = styled.div`
  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  padding: 10px;
  background: ${palette.face};
  font-family: ${pixelFont};
  color: ${palette.ink};
`;

const Top = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
`;

const Progress = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 18px;
`;

const Bar = styled.div`
  ${sunken};
  box-sizing: border-box;
  height: 22px;
  padding: 4px 2px 2px 4px;
`;

const Fill = styled.div`
  height: 100%;
  background: ${palette.select};
`;

// As in the spreadsheets: the sunken frame stays put and the list scrolls
// inside it, so its scrollbar keeps off the frame's edge.
const Frame = styled(Well)`
  flex: 1;
  min-height: 0;
  height: auto;
  display: flex;
  flex-direction: column;
`;

const List = styled.ul`
  flex: 1;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;

  & + & {
    border-top: 1px solid ${palette.face};
  }
`;

const Picture = styled.div`
  flex: none;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  background: ${palette.folder};
`;

const Text = styled.div`
  flex: 1;
  min-width: 0;

  h3 {
    margin: 0;
    font-size: 19px;
    font-weight: 600;
  }

  p {
    margin: 2px 0 0;
    font-size: 16px;
  }
`;

const Artist = styled.p`
  && {
    margin: 0;
    color: ${palette.shadow};
  }
`;

const Rarity = styled.span`
  flex: none;
  padding: 2px 8px;
  font-size: 15px;
  color: ${palette.titleText};
  background: ${({ $color }) => $color};
`;

const Empty = styled.p`
  margin: 0;
  padding: 16px;
  font-size: 18px;
  text-align: center;
`;

// The confirmation sits over the window, like a system dialog on top.
const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(26 26 34 / 0.35);
`;

const Dialog = styled.div`
  ${raised};
  box-sizing: border-box;
  width: min(320px, 90%);
  padding: 16px 18px 14px;

  p {
    margin: 0 0 14px;
    font-size: 18px;
    line-height: 1.35;
  }
`;

const Buttons = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
`;
