// app.js
const app = getApp();
var lose_power_times = 0;
App({
  globalDate:{
    //全局变量
    USER_DEBUG_SWITCH : true,

    isForeground: false, // 小程序是否在前台运行的标志位
    ship_latitude : 39.917419869255525,
    ship_longitude : 116.39647225916531,
    
    rm_flag : 0,
    ship_battery : 100,
    ship_tempe_DHT11 : 0,
    ship_hum_DHT11 : 0,
    ship_Pressure : 0.0,
    ship_H : 0.0,
    ship_light : 0,
    ship_cpu_temp : '0°C',

    start_action_flag : false,
    get_mqtt_flag : false,
    online_flag : false,
    debug_msg_flag : false,
    setting_task_flag : false,//设置路径点标志位
    start_task_flag : false,

    //水质监测数据
    ship_PH : 0,
    ship_TDS : 0,
    ship_temp : 0,
    ship_NTU : 0,
    ship_DO : 0,
    ship_DEBUG : 0,

    that : this,//垃圾javascript搁这跟我玩对象绕圈圈我直接一个全局变量定向
  },

  
  onShow: function () {
    // 小程序切回前台时执行的命令
    console.log('小程序切回前台');

    this.initBaiduYuyinAccessToken();  //初始化语音识别 baiduBccessToken


    this.globalDate.isForeground = true; // 设置为true，表示小程序在前台运行

    this.timer = setInterval(() => {

      if(this.globalDate.debug_msg_flag == true && this.globalDate.USER_DEBUG_SWITCH == true)
      {
        this.globalDate.debug_msg_flag = false;
        wx.showToast({
          title: 'Debug:' + this.globalDate.ship_DEBUG,
          icon: 'none', // 提示图标，可选值：success/loading/none
          duration: 1000, // 提示显示时间，单位为毫秒
          mask: false // 是否显示透明蒙层，防止触摸穿透
        });
      }


      if(this.globalDate.ship_battery <= 20)//电量低于20%的时候报警
      {
        lose_power_times ++;
        //console.log('电池报警' + this.globalDate.ship_battery);
        if(lose_power_times >= 100)
        {
          lose_power_times = 0;
          wx.showToast({
            title: '电量低于' + this.globalDate.ship_battery +'%请返航',
            icon: 'none', // 提示图标，可选值：success/loading/none
            duration: 3000, // 提示显示时间，单位为毫秒
            mask: false // 是否显示透明蒙层，防止触摸穿透
          });
        }
      }
      else{
        lose_power_times = 100;
      }

      wx.setKeepScreenOn({
        keepScreenOn: true
      })//保持屏幕常亮

    }, 100); // 每隔100ms秒更新一次
  },

  onHide: function () {
    // 小程序切到后台时执行的命令
    console.log('小程序切到后台');
    this.globalDate.isForeground = false; // 设置为false，表示小程序在后台运行

    clearInterval(this.timer); // 清除定时器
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
