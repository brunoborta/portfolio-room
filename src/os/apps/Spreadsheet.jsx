import styled from "styled-components";
import { PLAYLIST } from "../../eggs/eggs";
import { useEggs } from "../../eggs/eggStore";
import { Well, palette, pixelFont } from "../retro";

const ARTISTS = PLAYLIST.map((egg) => egg.artist).sort();

// playlist.xls: the song of every easter egg found so far, each with a
// dropdown of every artist. Nothing says whether a pick is right; matching
// them all is the last easter egg.
const Spreadsheet = () => {
  const found = useEggs((s) => s.found);
  const answers = useEggs((s) => s.answers);
  const answer = useEggs((s) => s.answer);
  const songs = PLAYLIST.filter((egg) => found.includes(egg.id));

  return (
    <Well>
      <Sheet>
        <table>
          <thead>
            <tr>
              <th aria-hidden="true" />
              <th>A</th>
              <th>B</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Row>1</Row>
              <Head>Song</Head>
              <Head>Artist</Head>
            </tr>
            {songs.map((egg, index) => (
              <tr key={egg.id}>
                <Row>{index + 2}</Row>
                <td>{egg.song}</td>
                <td>
                  <select
                    aria-label={`Artist of ${egg.song}`}
                    value={answers[egg.id] ?? ""}
                    onChange={(event) => answer(egg.id, event.target.value)}
                  >
                    <option value="" />
                    {ARTISTS.map((artist) => (
                      <option key={artist} value={artist}>
                        {artist}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Sheet>
    </Well>
  );
};

export default Spreadsheet;

const Sheet = styled.div`
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  font: 400 17px ${pixelFont};
  color: ${palette.ink};

  table {
    border-collapse: collapse;
    width: 100%;
    table-layout: fixed;
  }

  th,
  td {
    height: 30px;
    padding: 0 8px;
    border: 1px solid ${palette.face};
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  thead th {
    background: ${palette.face};
    font-weight: 600;
    text-align: center;
  }

  thead th:first-child {
    width: 36px;
  }

  select {
    width: 100%;
    border: none;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
`;

const Row = styled.th`
  background: ${palette.face};
  text-align: center !important;
  font-weight: 600;
`;

const Head = styled.td`
  font-weight: 600;
`;
