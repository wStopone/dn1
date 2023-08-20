// pages/home/home.js

const index = require('../index/index.js')

const app = getApp()
const mark_point = '/image/目标.png'
const ship_mark_point = '/image/帆船.png'

//语音识别相关
const recorderManager = wx.getRecorderManager()
/////////////////////////////
var user_latitude = 0;
var user_longitude = 0;

var times = 0;
var online_times = 0;
Page({
  /**
   * 页面的初始数据
   */
  data: {

    batteryPercent: app.globalDate.ship_battery,
    isHidden : false,
    latitude: app.globalDate.ship_latitude,
    longitude: app.globalDate.ship_longitude,
    isOn: app.globalDate.online_flag,
    ship_cpu_temp : app.globalDate.ship_cpu_temp,

    markers:[
      {
          id:0,
          title: '船体',
          iconPath : ship_mark_point,
          latitude :app.globalDate.ship_latitude,
          longitude :app.globalDate.ship_longitude,
          joinCluster:false,
          width : 20,
          height : 24
      },
      ],

      polyline: [{
        points : [{}],
        color: "#FF0000DD",
        width: 3,
        borderWidth: 2, //线的边框宽度，还有很多参数，请看文档 
        dottedLine: false,
        arrowLine: true,
      }]
  },




  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    this.mapCtx = wx.createMapContext('mapId')

    this.mapCtx.on('markerClusterClick', res => {
      console.log('markerClusterClick', res)
    })


    
    
    // 使用默认聚合效果时可注释下一句
    //this.bindEvent()
  },

  addMarkers() {
    if(app.globalDate.setting_task_flag == true)
    {
      let markers = this.data.markers
      markers.unshift({
        id: markers.length,
        title: '标记' + markers.length,
        iconPath: mark_point,
        latitude: user_latitude,
        longitude: user_longitude,
        joinCluster:false,
        width: 20,
        height: 24
      })
      this.setData({
        markers: markers
      })
  }
  else{
    wx.showToast({
      title: '请点击设置路径',
      icon: 'none', // 提示图标，可选值：success/loading/none
      duration: 3000, // 提示显示时间，单位为毫秒
      mask: false // 是否显示透明蒙层，防止触摸穿透
    });
  }
},


  //这些是自定义按钮
  ///////////////////////////////////////////////////
  removeallpolyline() {
    // let markers = this.data.markers
    // if(markers[0].id != 0)
    // {
    //   markers.shift({});
    //   this.setData({
    //     markers: markers
    //   })
    // }
    this.rm_all_polyline();
    index.sendmsg("pubMsg", "thing.service.run.params:removeallpolyline");
  },

  removeallmarkers() {
    let markers = this.data.markers
    while(markers[0].id != 0)
    {
      markers.shift({});
    }
    this.setData({
      markers: markers
    })
    index.sendmsg("pubMsg", "thing.service.run.params:removeallmarkers");
  },

  zhixing(){
    // console.log('直行');
    index.sendmsg("pubMsg", "thing.service.run.params:ship_forward");
  },

  xuanzhuan(){
    index.sendmsg("pubMsg", "thing.service.run.params:ship_rotate");
  },

  daohang(){
    app.globalDate.setting_task_flag = true;
    index.sendmsg("pubMsg", "thing.service.run.params:ship_GPS");
    app.globalDate.start_action_flag = true;

  },

  stop(){
    index.sendmsg("pubMsg", "thing.service.run.params:ship_stop");
    app.globalDate.start_action_flag = false;
    this.rm_all_polyline();
  },

  start_task(){
    app.globalDate.setting_task_flag = false;
    
    index.sendmsg("pubMsg", "thing.service.run.params:ship_start");
  },

  reboot(){
/*
    wx.getSetting({ 
      success: function(res) { 
        if (res.authSetting['scope.userLocation']) { // 用户已经授权获取位置信息 // 可以调用wx.getLocation()方法获取位置信息 
        this.getuserloction();
    } 
    else {
      // 用户未授权获取位置信息 
      // 可以引导用户打开设置页面进行授权
    wx.openSetting({ success: function(res) { 
      if (res.authSetting['scope.userLocation']) { 
        // 用户已经授权获取位置信息 
        // 可以调用wx.getLocation()方法获取位置信息
        this.getuserloction();
       } 
        else { 
          // 用户仍然未授权获取位置信息 
          // 可以提示用户无法获取位置信息 
          console.log('为获取到位置信息，可能用户未给定权限');
           wx.showModal({
             content: `未授权位置信息`,
             showCancel: false,
           });
        } } })
    } } })
*/
    index.sendmsg("pubMsg", "thing.service.run.params:restart");

  },


  automatic: function(e) {
    console.log('switch状态改变', e.detail.value)
    if(e.detail.value == true){
      index.sendmsg("pubMsg", "thing.service.run.params:ship_ctrl_mode:1");
      this.setData({isHidden : true});
    }
    else{
      index.sendmsg("pubMsg", "thing.service.run.params:ship_ctrl_mode:0");
      this.setData({isHidden : false});
    }
    // 在这里可以根据开关状态进行其他操作
  },
   
////////////////////////////////////////////
  ship_complex_rm_mark(){
    let markers = this.data.markers
    if(markers[0].id != 0)
    {
      markers.pop({});
      this.ship_mark_flash();

      this.setData({
        markers: markers
      })
    }
  },

  ship_mark_flash(){
    let markers = this.data.markers;

    markers[markers.length-1]={
      id:0,
      title: '船体',
      iconPath : ship_mark_point,
      latitude :app.globalDate.ship_latitude,
      longitude :app.globalDate.ship_longitude,
      joinCluster:false,
      width : 20,
      height:24
    }
    this.setData({
      markers: markers
    })

    
    // console.log('更新了船的位置');

    // this.setData({
    //   latitude: app.globalDate.ship_latitude,
    //   longitude: app.globalDate.ship_longitude
    // });


    // this.updateMarker(0,app.globalDate.ship_latitude,app.globalDate.ship_longitude);

  },
  add_polyline(ship_latitude,ship_longitude){
    // 获取当前polyline数组
    let points = this.data.polyline[0].points;
   console.log ('添加一条线');

   if(points.length == 1)
   {
    points[0] = ({
      latitude: ship_latitude,
      longitude: ship_longitude,
   });
   }
    // 添加一个新的点
    points.push({
       latitude: ship_latitude,
       longitude: ship_longitude,
    });
 
    // 更新polyline数组
    this.setData({
      polyline: [{
        points: points,
        color: "#FF0000DD",
        width: 3,
        borderWidth: 2, //线的边框宽度，还有很多参数，请看文档 
        dottedLine: false,
        arrowLine: true,
      }],
    });
 
    // 更新地图视野，使新的点可见
   //  this.mapCtx.includePoints({
   //    points: polyline,
   //    padding: [100]
   //  })
 },
 
  rm_all_polyline(){
   // 更新polyline数组
   this.setData({
    polyline: [{
      points: [{}],
      color: "#FF0000DD",
      width: 3,
      borderWidth: 2, //线的边框宽度，还有很多参数，请看文档 
      dottedLine: false,
      arrowLine: true,
    }],
  });
 },
  // updateMarker: function(markerId, newLatitude, newLongitude) {
    
  //   // 获取当前地图上的所有标记信息
  //   const markers = this.data.markers;
  
  //   // 找到要更新的标记点
  //   const marker = markers.find(marker => marker.id === markerId);
  
  //   // 更新标记点的位置
  //   marker.latitude = newLatitude;
  //   marker.longitude = newLongitude;



  //   // 先更新页面数据
  //   this.setData({
  //     markers: markers
  //   });


   
  // },


  onMapTap: function (e) {
    let zuobiao = '';
    console.log(e)
    user_latitude = e.detail.latitude,
    user_longitude = e.detail.longitude,
    zuobiao = "CJ02:A,"+ user_latitude + ",N," + user_longitude + ",E";
    index.sendmsg("pubMsg", zuobiao)
    this.addMarkers() ;
  },




  onMarkerTap(e) {
    console.log('@@ markertap', e)
  },

  onCalloutTap(e) {
    console.log('@@ onCalloutTap', e)
  },

  onLabelTap(e) {
    console.log('@@ labletap', e)
  },



  //语音识别
handleTouchStart: function(e){

  console.log('开始语音识别');
  //录音参数
  const options = {
    sampleRate: 16000,
    numberOfChannels: 1,
    encodeBitRate: 48000,
    format: 'PCM'
  }
  //开启录音
  recorderManager.start(options);
  wx.showLoading({
    title: '正在识别中...',
  })
},
handleTouchEnd: function(e){
  console.log('结束语音识别');
  recorderManager.stop();

//监测到语音识别结束
  recorderManager.onStop((res) => {

    console.log('监测到语音识别结束');

    var baiduBccessToken = wx.getStorageSync("baidu_yuyin_access_token");
    var tempFilePath = res.tempFilePath;//音频文件地址
    // var fileSize = res.fileSize;
    const fs = wx.getFileSystemManager();
    fs.readFile({//读取文件并转为ArrayBuffer
      filePath: tempFilePath,
      success(res) {
        
        const base64 = wx.arrayBufferToBase64(res.data);
        //console.log(base64);
        var fileSize = res.data.byteLength;
        //console.log(fileSize);
        wx.request({
          url: 'https://vop.baidu.com/server_api',
          data: {
            format: 'pcm',
            rate: 16000,
            channel: 1,
            cuid: 'little_program',
            token: baiduBccessToken,
            speech: base64,
            len: fileSize
          },
          method: 'POST',
          header: {
            'content-type': 'application/json' // 默认值
          },
          success(res) {
            wx.hideLoading();
            console.log(res.data);
            var result = res.data.result;
              console.log(result); 

              if(result == "停止。")
              {
                wx.showToast({
                  title: "已停止!",
                  icon: 'success',
                  duration: 3000
                });
                index.sendmsg("pubMsg", "thing.service.run.params:ship_stop");
              }
              else if(result == "航行矫正。")
              {
                wx.showToast({
                  title: "航行矫正!",
                  icon: 'success',
                  duration: 3000
                });
                index.sendmsg("pubMsg", "thing.service.run.params:ship_rotate");

              }
              else if(result == "开始任务。")
              {
                wx.showToast({
                  title: "开始任务!",
                  icon: 'success',
                  duration: 3000
                });
                index.sendmsg("pubMsg", "thing.service.run.params:ship_start");

              }
              else if(result == "手动监测。")
              {
                wx.showToast({
                  title: "手动监测!",
                  icon: 'success',
                  duration: 3000
                });
                index.sendmsg("pubMsg", "thing.service.run.params:ship_forward");
              }
              else{
                wx.showToast({
                  title: "未识别到指令!",
                  icon: 'none',
                  duration: 3000
                })
                return ;
              }
            }
            
            
            //var keyword = result[0];
            //keyword = keyword.replace("。", "");
            //wx.navigateTo({
            //  url: '/pages/search/search?keyword=' + keyword
            //})
          }
        )
      }
    })

    
  })

},







  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.timer = setInterval(() => {

      this.ship_mark_flash();//自动监听坐标变更

      this.setData({
        batteryPercent : app.globalDate.ship_battery,
        isOn : app.globalDate.online_flag,
        ship_cpu_temp : app.globalDate.ship_cpu_temp,
      })//刷新电池信息和在线信息

      if(app.globalDate.rm_flag == 1)//监听任务删除
      {
        this.removeMarkers();
        app.globalDate.rm_flag = 0;
      }

      if(times >= 50)//每5s发送一次心跳信息
      {
        if(app.globalDate.isForeground == true){
          app.globalDate.isForeground = false;
          //index.reconnect();
        }

        //index.sendmsg("pubMsg", "thing.service.run.params:beats");
        //这边先不做心跳处理了，改成使用服务器进行心跳广播

        if(app.globalDate.start_action_flag == true)
        {
          this.add_polyline(app.globalDate.ship_latitude,app.globalDate.ship_longitude);
        }
        times = 0;
      }
      else times ++;

      if(app.globalDate.get_mqtt_flag == true)
      {
        app.globalDate.get_mqtt_flag = false;
        online_times = 0
      }
      else if(online_times >= 250)
      {
        online_times = 0;
        app.globalDate.online_flag = false;
      }
      else online_times ++;


    }, 100); // 每隔100ms秒更新一次
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
  // 页面卸载时执行的操作

  clearInterval(this.timer); // 清除定时器
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})

function rm_a_task()
{
  this.removeMarkers();
}

function getuserloction() {
  console.log('用户权限获取应该都正常');
  wx.getLocation({ type: 'wgs84', success: function(res) {
  var latitude = res.latitude 
  var longitude = res.longitude 
  var speed = res.speed 
  var accuracy = res.accuracy // 在这里可以使用获取到的位置信息进行其他操作 
  index.sendmsg("pubMsg", "thing.service.run.params:comeback_location:"+latitude+',N,'+longitude+',E');
 } })
}


//
