const MY_APP_ID = 'b2f1dcc3-b629-4fdd-b8c3-a8d580dab056';
const MY_GENOME_ID = 'ef42bf34-afeb-4df1-bb15-394e20073086';
const LANG = 'en-US';
//const NEXT_URL = location.href.slice(0, location.href.lastIndexOf("/")+1) + "nextUrlMainPage.html";
const CUR_URL_NO_PARAMS = location.href.split("?")[0];
const QUERY_STRING = window.location.search;
const NEXT_URL = CUR_URL_NO_PARAMS.slice(0, CUR_URL_NO_PARAMS.lastIndexOf("/")+1) + "nextUrlMainPage.html" + QUERY_STRING;
const MY_CALLBACK_PAGE = CUR_URL_NO_PARAMS.slice(0, CUR_URL_NO_PARAMS.lastIndexOf("/")+1) + "callback_thirdPartyCookiesBlockedMainPage.html" + QUERY_STRING;
const MY_PARAMS = 'appId=' + MY_APP_ID + '&genomeId=' + MY_GENOME_ID + '&lang=' + LANG + '&nextUrl=' + NEXT_URL;
const ENV = 'UAT';
const LOGIN_URL = 'https://uat-connect.ubisoft.com/login?' + MY_PARAMS;
const SIGN_URL = 'https://uat-connect.ubisoft.com/create?' + MY_PARAMS;
const AVATAR_URL = 'https://uat-ubisoft-avatars.akamaized.net/';
const GET_GAME_DATA = 'getGameDataUAT/';
const GET_GAME_LIKE = 'getGameLikeUAT/';
const UPDATE_GAME_DATA = 'updateGameDataUAT/';
const UPDATE_GAME_LIKE = 'updateGameLikeUAT/';
const UPDATE_GAME_COMMENTS  = 'updateGameCommentsUAT';
const GAME_URL = "RabbidsWildRace/index.html";
const PATH = "https://uat.nano.ubisoft.com/l1nv54nd53845714n/index.html";
const FB_APPID = "322672265443395";
const FACEBOOK_ACCESS_TOKEN = "5515241619441620";
const DOMAIN = 'uat.nano.ubisoft.com';
const COOKIE_USER_CHOICE = "TC_OPTOUT_SDK";
const COOKIE_ADS_ENABLE = "UBI_PRIVACY_ADS_OPTOUT";
const COOKIE_ANALYTICS_ENABLE = "UBI_PRIVACY_AA_OPTOUT";

// Get Data
const GAMES_ID = {
    RWR: ["LIVE", 'RABBIDS-NANO-BANNER-PLAY-NOW.png',true], // ID : (Game Path , Game Banner (No QR))
    TMB: ["LIVE", 'TRACKMANIA-NANO-BANNER-PLAY-NOW.png',true],
    HSA: ["LIVE", 'HUNGRY-SHARK-NANO-BANNER-PLAY-NOW.png',true],
    ASB: ["SOON", 'UASB-Nano-Banner-Comming-Soon.png',false],
    RVP: ["SOON", 'RVP-Nano-Banner-Coming-Soon.png',false],
    ACF: ["SOON", 'ACFR-Nano-Banner-Coming-Soon.png',false],
    NGC: ["LIVE", 'RABBIDS-NANO-BANNER-PLAY-NOW.png',false], // ID : (Game Path , Game Banner (No QR))
    HSA_Dev: ["LIVE", 'HUNGRY-SHARK-NANO-BANNER-PLAY-NOW.png',false] // ID : (Game Path , Game Banner (No QR))
   };