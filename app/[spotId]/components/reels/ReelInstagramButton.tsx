"use client";

import { formatInstagramUrl } from "@/lib/photo-spots";
import { ActionIcon, Indicator, Menu } from "@mantine/core";
import { IconBrandInstagram } from "@tabler/icons-react";
import { InstagramInspoButton } from "./InstagramInspoButton";

type ReelInstagramButtonProps = {
  urls: string[];
  // Opens the sheet for adding a link, when there aren't any yet.
  onAdd: () => void;
};

// A reel idea's round Instagram button. One link opens straight away; several show how many
// there are and open a menu to pick from.
export function ReelInstagramButton({ urls, onAdd }: ReelInstagramButtonProps) {
  if (urls.length <= 1) return <InstagramInspoButton url={urls[0] ?? null} onAdd={onAdd} />;

  return (
    <Menu
      position="bottom-end"
      radius="md"
      shadow="md"
      // Bigger tap targets than Mantine's compact default, as on the spot's menu.
      styles={{ item: { fontSize: 16, padding: "12px 14px", minHeight: 48 } }}
    >
      <Indicator label={urls.length} size={16} offset={3} color="amber.5" autoContrast>
        <Menu.Target>
          <ActionIcon
            aria-label={`Open Instagram inspo, ${urls.length} links`}
            variant="default"
            radius="xl"
            size={32}
            bg="teal.5"
          >
            <IconBrandInstagram size={17} color="var(--mantine-color-amber-5)" />
          </ActionIcon>
        </Menu.Target>
      </Indicator>
      <Menu.Dropdown>
        {urls.map((url) => (
          <Menu.Item
            key={url}
            component="a"
            href={url}
            target="_blank"
            rel="noreferrer"
            leftSection={<IconBrandInstagram size={16} />}
          >
            {formatInstagramUrl(url)}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
