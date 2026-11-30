window.aiptag = window.aiptag || {cmd: []};
aiptag.cmd.display = aiptag.cmd.display || [];
aiptag.cmd.player = aiptag.cmd.player || [];

//CMP tool settings
aiptag.cmp = {
    show: false,
    position: "centered",  //centered, bottom
    button: true,
    buttonText: "Privacy settings",
    buttonPosition: "bottom-left" //bottom-left, bottom-right, top-left, top-right
}

var adVideoGlobalId = 'preroll';  //this ID is used by AdInPlay lib (tag.min.js), so please don't change
var adPrepollCallback = null;  //this callback wil be assigned in Ads_impl_AdInPlaySrv
var adRewardGrantedCB = null;  //this callback wil be assigned in Ads_impl_AdInPlaySrv
var adRewardClosedCB = null
aiptag.cmd.player.push(function() {
  adplayer = new aipPlayer({
    AIP_REWARDEDCOMPLETE: function (evt)  {
      // alert("Rewarded Ad Completed: " + evt);
      adRewardClosedCB(evt);
    },
    AIP_REWARDEDGRANTED : function (evt) {
      adRewardGrantedCB(evt);
    },
    AD_WIDTH: 960,
    AD_HEIGHT: 540,
    AD_FULLSCREEN: true,
    AD_CENTERPLAYER: true,
    LOADING_TEXT: 'loading advertisement',
    PREROLL_ELEM: function(){return document.getElementById(adVideoGlobalId)},
    AIP_COMPLETE: function (evt)  {
      /*******************
      ***** WARNING *****
      *******************
      Please do not remove the PREROLL_ELEM
      from the page, it will be hidden automaticly.
      If you do want to remove it use the AIP_REMOVE callback.
      */
      // alert("Preroll Ad Completed: " + evt);
      adPrepollCallback(evt);
    },
    AIP_REMOVE: function ()  {
      // Here it's save to remove the PREROLL_ELEM from the page if you want. But it's not recommend.
    }
  });
});