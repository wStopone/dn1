// app.js

App({
  globalDate:{
    //全局变量
    isForeground: false, // 小程序是否在前台运行的标志位
    ship_latitude : 24.62359,
    ship_longitude : 118.086477,
    that : this,//垃圾javascript搁这跟我玩对象绕圈圈我直接一个全局变量定向
    rm_flag : 0,
    ship_battery : 50,

    start_action_flag : false,
    get_mqtt_flag : false,
    online_flag : false,

    //水质监测数据
    ship_PH : 0,
    ship_TDS : 0,
    ship_temp : 0,
    ship_NTU : 0,
    ship_DO : 0,
  },

  onShow: function () {
    // 小程序切回前台时执行的命令
    console.log('小程序切回前台');

    this.initBaiduYuyinAccessToken();  //初始化语音识别 baiduBccessToken


    this.globalDate.isForeground = true; // 设置为true，表示小程序在前台运行
  },

  onHide: function () {
    // 小程序切到后台时执行的命令
    console.log('小程序切到后台');
    this.globalDate.isForeground = false; // 设置为false，表示小程序在后台运行
  },

  onLaunch: function () {
    
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        // env 参数说明：
        //   env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会默认请求到哪个云环境的资源
        //   此处请填入环境 ID, 环境 ID 可打开云控制台查看
        //   如不填则使用默认环境（第一个创建的环境）
        env: '36359633',
        traceUser: true,
      })
    }
 
 
    this.globalData = {
      baiduyuyin:{
        apiKey: 'cUQexglXxjnDLfLYyAYPbaB8',
        secretKey: 'wfp4NuFNkBHBYtrmiTkMst9IfnQxx6nI',
        url: 'https://openapi.baidu.com/oauth/2.0/token'
      }
    }
  },

  initBaiduYuyinAccessToken: function () {
    var that = this;
    var baiduBccessToken = wx.getStorageSync("baidu_yuyin_access_token");
    if (baiduBccessToken == undefined || baiduBccessToken == '') {
      that.getBaiduYuyinAccessToken();
    } else {
      var baiduTime = wx.getStorageSync("baidu_yuyin_time");
      var timeNum = new Date(parseInt(new Date().getTime() - baiduTime) * 1000).getDay();
      if (timeNum > 28) {
        that.getBaiduAccessToken();
      }
    }
  },
  getBaiduYuyinAccessToken: function () {
    var that = this;
    var baiduyuyin = that.globalData.baiduyuyin;
    console.log(baiduyuyin);
    wx.request({
      url: baiduyuyin.url,
      data: {
        grant_type: 'client_credentials',
        client_id: baiduyuyin.apiKey,
        client_secret: baiduyuyin.secretKey
      },
      method: 'POST',
      header: {
        'content-type': 'application/x-www-form-urlencoded'
      },
      success(res) {
        wx.setStorageSync("baidu_yuyin_access_token", res.data.access_token);
        wx.setStorageSync("baidu_yuyin_time", new Date().getTime());
      }
    })
  },

})
