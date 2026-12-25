# RPlFinder

![RPlFinder ui](./assets/readme/rplfinder.png)

> Chrome only extension for now.

An extension that allows you to easily find players in a specific roblox place.

Programs like this have been made before, which resulted in Roblox setting restrictions on their web api.

Because of this, the extension is not 100% accurate. When the search fails, the extension will display the chance of finding a player.

**Warning: Because of the way this extension works (checking if the target user profile picture matches anybody else's in the game), it may find a player with the same profile picture, but it may not be your desired player.**

**Note: this may conflict other roblox extensions that change the servers tab like RoPro**

## Usage:

- Go to any roblox game
- Go to the 'servers' tab.
- The RPlFinder ui should be the first thing in the servers list. (if it's not, make an issue)
- Enter the target player's username and click 'Search'.

![GIF demo](./assets/readme/rplfinder-demo2.gif)

## [Video demo](./assets/readme/rplfinder-demo.mp4)

## Installing:

Since this extension is not on the chrome web store, you will have to use an alternative installation method.

- Extract the extension if it is compressed
- Go to chrome extensions
- Click 'developer mode'
- Click 'load unpacked' at the top left, and select the extension directory.

## Building/bundling:

- Install node and pnpm
- To build, run `pnpm build`.
- To bundle, run `pnpm bundle`. (you do not need to run build first)
