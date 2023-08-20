import mqtt from "../../utils/mqtt.min.js";


const app = getApp();


Page({

  data: {
    client: "weixin",
    conenctBtnText: "连接",
    host: "nanxiangzi.imwork.net",
    subTopic: "public",
    pubTopic: "public",
    pubMsg: "Hello! I am from WeChat miniprogram",
    receivedMsg: "",
    mqttOptions: {
      username: "admin",
      password: "a8912466",
      reconnectPeriod: 1000, // 1000毫秒，设置为 0 禁用自动重连，两次重新连接之间的间隔时间
      connectTimeout: 30 * 1000, // 30秒，连接超时时间
      // 更多参数请参阅 MQTT.js 官网文档：https://github.com/mqttjs/MQTT.js#mqttclientstreambuilder-options
      // 更多 EMQ 相关 MQTT 使用教程可在 EMQ 官方博客中进行搜索：https://www.emqx.com/zh/blog
    },
  },

  get_my_data(dataname){
    var data = wx.getStorageSync(dataname)
    if(data)
    {
      console.log('读取到了本地'+dataname+'的数据');
      this.setValue (dataname, data);
    }
    else 
    {
      console.log('本地没有'+dataname+'的数据');
    }
  },

//页面加载成功后初始化一次
  onReady() {
    console.log('初始化成功');
    app.globalDate.that = this;
    //这边获取一次本地的存储数据，没有则使用默认数据
    this.get_my_data('host');
    this.get_my_data('subTopic');
    this.get_my_data('pubTopic');

    this.connect();//页面加载成功后就连接（别问，问就是我懒）
  },
  onshow(){
  },

  setValue (key, value) {
    this.setData({
      [key]: value,
    });
    //console.log('设置了新的数据')
  },
  setHost(e) {
    this.setValue("host", e.detail.value);
  },
  setSubTopic(e) {
    this.setValue("subTopic", e.detail.value);
  },
  setPubTopic(e) {
    this.setValue("pubTopic", e.detail.value);
  },
  setPubMsg(e) {
    this.setValue("pubMsg", e.detail.value);
  },
  setRecMsg(msg) {
    this.setValue("receivedMsg", msg);
  },



  clear_display(){
    this.setValue("receivedMsg", "");
  },


  connect() {
    // MQTT-WebSocket 统一使用 /path 作为连接路径，连接时需指明，但在 EMQX Cloud 部署上使用的路径为 /mqtt
    // 因此不要忘了带上这个 /mqtt !!!
    // 微信小程序中需要将 wss 协议写为 wxs，且由于微信小程序出于安全限制，不支持 ws 协议


    //当连接服务器时把设置的参数存到本地
    wx.setStorageSync('host', this.data.host);
    wx.setStorageSync('subTopic', this.data.subTopic);
    wx.setStorageSync('pubTopic', this.data.pubTopic);

    try {
      this.setValue("conenctBtnText", "连接中...");
      const clientId = new Date().getTime();
      this.data.client = mqtt.connect(`wxs://${this.data.host}:8084/mqtt`, {
        ...this.data.mqttOptions,
         clientId,
       });

      this.data.client.on("connect", () => {
        wx.showToast({
          title: "连接成功",
        });
        this.setValue("conenctBtnText", "连接成功")
        ;

        this.subscribe();//这边在连接成功后直接订阅主题

        this.data.client.on("message", (topic, payload) => {
          //不显示弹窗
          // wx.showModal({
          //   content: `收到消息 - Topic: ${topic}，Payload: ${payload}`,
          //   showCancel: false,
          // });
          const currMsg = this.data.receivedMsg ? `<br/>${payload}` : payload;
          
          this.setValue("receivedMsg", this.data.receivedMsg.concat(currMsg));

          //这边开始处理接收到的消息

          let getmsg = payload.toString();
          console.log('MQTT接收数据：'+getmsg);

          //先定义一些协议内容

          var get_ship_beats = /thing.service.run:beats1/;

          var get_ship_locatin = /thing.service.run:ship_locatin:(.*?),N,(.*?),E/;

          var get_ship_task_over = /thing.service.run:ship_task_over/;

          var get_ship_battery = /thing.service.run:ship_battery:(.*?)%/;

          var get_ship_temp = /thing.service.run:ship_temp:(.*?);/;

          var get_ship_NTU = /thing.service.run:ship_NTU:(.*?);/;

          var get_ship_TDS = /thing.service.run:ship_TDS:(.*?);/;

          var get_ship_PH = /thing.service.run:ship_PH:(.*?);/;

          var get_ship_DO = /thing.service.run:ship_DO:(.*?);/;

          var get_ship_tempe_DHT11 = /thing.service.run:tempe_DHT11:(.*?);/;

          var get_ship_hum_DHT11 = /thing.service.run:hum_DHT11:(.*?);/;

          var get_ship_Pressure = /thing.service.run:Pressure:(.*?);/;

          var get_ship_H = /thing.service.run:H:(.*?);/;

          var get_ship_light = /thing.service.run:light:(.*?);/;

          var get_ship_cpu_temp = /thing.service.run:ship_cpu_temp:(.*?)#/;

          var get_ship_DEBUG = /Debug_ship_(.*?)#/;
          

          if(get_ship_beats.test(getmsg) == true){
            console.log('识别到船体心跳');
            app.globalDate.get_mqtt_flag = true;
            app.globalDate.online_flag = true;
          };

          if(get_ship_locatin.test(getmsg) == true){

            var ship_location = get_ship_locatin.exec(getmsg);
            app.globalDate.ship_latitude = ship_location[1];
            app.globalDate.ship_longitude = ship_location[2];
            console.log('识别到船体坐标'+ship_location[1]+',N,'+ ship_location[2]+',E');
          };

          if(get_ship_task_over.test(getmsg) == true){
            console.log('识别到删除任务命令');
            app.globalDate.rm_flag = 1;
          };

          if(get_ship_battery.test(getmsg) == true){
            console.log('获取到船载电池电量数据');
            var ship_battery = get_ship_battery.exec(getmsg);
            app.globalDate.ship_battery = ship_battery[1];

          };

          if(get_ship_temp.test(getmsg) == true){
            console.log('获取到船载水温数据');
            var ship_temp = get_ship_temp.exec(getmsg);
            app.globalDate.ship_temp = ship_temp[1];
          };

          if(get_ship_NTU.test(getmsg) == true){
            console.log('获取到船载浊度数据');
            var ship_NTU = get_ship_NTU.exec(getmsg);
            app.globalDate.ship_NTU = ship_NTU[1];
          };

          if(get_ship_PH.test(getmsg) == true){
            console.log('获取到船载PH数据');
            var ship_PH = get_ship_PH.exec(getmsg);
            app.globalDate.ship_PH = ship_PH[1];
          };

          if(get_ship_TDS.test(getmsg) == true){
            console.log('获取到船TDS数据');
            var ship_TDS = get_ship_TDS.exec(getmsg);
            app.globalDate.ship_TDS = ship_TDS[1];
          };

          if(get_ship_DO.test(getmsg) == true){
            console.log('获取到船DO数据');
            var ship_DO = get_ship_DO.exec(getmsg);
            app.globalDate.ship_DO = ship_DO[1];
          };

          if(get_ship_tempe_DHT11.test(getmsg) == true){
            console.log('获取到船温度数据');
            var ship_tempe_DHT11 = get_ship_tempe_DHT11.exec(getmsg);
            app.globalDate.ship_tempe_DHT11 = ship_tempe_DHT11[1];
          };

          if(get_ship_hum_DHT11.test(getmsg) == true){
            console.log('获取到船湿度数据');
            var ship_hum_DHT11 = get_ship_hum_DHT11.exec(getmsg);
            app.globalDate.ship_hum_DHT11 = ship_hum_DHT11[1];
          };

          if(get_ship_Pressure.test(getmsg) == true){
            console.log('获取到船气压数据');
            var ship_Pressure = get_ship_Pressure.exec(getmsg);
            app.globalDate.ship_Pressure = ship_Pressure[1];
          };

          if(get_ship_H.test(getmsg) == true){
            console.log('获取到船海拔数据');
            var ship_H = get_ship_H.exec(getmsg);
            app.globalDate.ship_H = ship_H[1];
          };

          if(get_ship_light.test(getmsg) == true){
            console.log('获取到船光照数据');
            var ship_light = get_ship_light.exec(getmsg);
            app.globalDate.ship_light = ship_light[1];
          };

          if(get_ship_cpu_temp.test(getmsg) == true){
            console.log('获取到船cpu温度数据');
            var ship_cpu_temp = get_ship_cpu_temp.exec(getmsg);
            app.globalDate.ship_cpu_temp = ship_cpu_temp[1] + '°C';
          };

          if(get_ship_DEBUG.test(getmsg) == true){
            console.log('获取到调试信息');
            var ship_DEBUG = get_ship_DEBUG.exec(getmsg);
            app.globalDate.ship_DEBUG = ship_DEBUG[1];
            app.globalDate.debug_msg_flag = true;
          };

        });

        this.data.client.on("error", (error) => {
          this.setValue("conenctBtnText", "连接");
          console.log("onError", error);
        });

        this.data.client.on("reconnect", () => {
          this.setValue("conenctBtnText", "连接");
          console.log("reconnecting...");
        });

        this.data.client.on("offline", () => {
          this.setValue("conenctBtnText", "连接");
          console.log("onOffline");
        });
        // 更多 MQTT.js 相关 API 请参阅 https://github.com/mqttjs/MQTT.js#api
      });
    } catch (error) {
      this.setValue("conenctBtnText", "连接");
      console.log("mqtt.connect error", error);
    }
  },

  //订阅主题
  subscribe() {
    if (this.data.client) {
      this.data.client.subscribe(this.data.subTopic);
      // wx.showModal({
      //   content: `成功订阅主题：${this.data.subTopic}`,
      //   showCancel: false,
      // });
      return;
    }
    wx.showToast({
      title: "请先点击连接",
      icon: "error",
    });
  },

  unsubscribe() {
    if (this.data.client) {
      this.data.client.unsubscribe(this.data.subTopic);
      // wx.showModal({
      //   content: `成功取消订阅主题：${this.data.subTopic}`,
      //   showCancel: false,
      // });
      return;
    }
    wx.showToast({
      title: "请先点击连接",
      icon: "error",
    });
  },

  publish() {
    //console.log('publish')
    if (this.data.client) {
      this.data.client.publish(this.data.pubTopic, this.data.pubMsg);
      return;
    }
    wx.showToast({
      title: "请先点击连接",
      icon: "error",
    });
  },

  disconnect() {

    this.unsubscribe();//这边在断开连接前取消订阅主题

    this.data.client.end();
    this.data.client = null;
    this.setValue("conenctBtnText", "连接");
    wx.showToast({
      title: "成功断开连接",
    });
  },
});


function sendmsg(key, value){
  console.log('发送');
  //console.log(app.globalDate.that);


  app.globalDate.that.setValue(key,value);

  app.globalDate.that.publish();
};

function reconnect(){
  console.log('mqtt重连');
  //app.globalDate.that.disconnect();
  app.globalDate.that.connect();
};

 module.exports.sendmsg = sendmsg
 module.exports.reconnect = reconnect
