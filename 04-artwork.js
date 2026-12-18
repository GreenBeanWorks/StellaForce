'use strict';
const sfArt = {};
function sfImage(name, uri) {
 sfArt[name]=uri;
}
sfImage("black-suit.png","assets/members/black-suit.png");
sfImage("black.png","assets/members/black.png");
sfImage("blue-suit.png","assets/members/blue-suit.png");
sfImage("blue.png","assets/members/blue.png");
sfImage("pink-suit.png","assets/members/pink-suit.png");
sfImage("pink.png","assets/members/pink.png");
sfImage("red-suit.png","assets/members/red-suit.png");
sfImage("red.png","assets/members/red.png");
sfImage("team.png","assets/home/team.gif");
sfImage("yellow-suit.png","assets/members/yellow-suit.png");
sfImage("yellow.png","assets/members/yellow.png");
sfArt['logo.png']=document.querySelector('#entrance .logo img').src;
sfArt['mark.svg']=document.querySelector('.brand img').src;
const sfPreview=Array.from(document.querySelectorAll('#entrance .slice img'),el=>el.src);
