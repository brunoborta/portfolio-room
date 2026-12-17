import styled from "styled-components";
import { entries } from "../fileSystem";
import { useOsStore } from "../osStore";
import { palette, pixelFont, sunken } from "../retro";

const Grid = styled.ul`
  ${sunken};
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  height: 100%;
  margin: 0;
  padding: 14px;
  overflow: auto;
  list-style: none;
`;

const Thumb = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border: none;
  background: ${({ $selected }) => ($selected ? palette.select : "none")};
  color: ${({ $selected }) => ($selected ? palette.selectText : palette.ink)};
  font: 400 15px ${pixelFont};
  cursor: pointer;

  img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    image-rendering: pixelated;
  }
`;

// A folder window: thumbnails select on click and open on double click.
const Photos = ({ entry }) => {
  const selectedId = useOsStore((s) => s.selectedId);
  const select = useOsStore((s) => s.select);
  const open = useOsStore((s) => s.open);

  return (
    <Grid>
      {entry.children.map((id) => {
        const photo = entries[id];
        return (
          <li key={id}>
            <Thumb
              type="button"
              $selected={selectedId === id}
              onClick={() => (selectedId === id ? open(id) : select(id))}
              onDoubleClick={() => open(id)}
              onKeyDown={(event) => event.key === "Enter" && open(id)}
            >
              <img src={photo.src} alt="" draggable={false} />
              <span>{photo.name}</span>
            </Thumb>
          </li>
        );
      })}
    </Grid>
  );
};

export default Photos;
