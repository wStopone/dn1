# 基于NB-IOT的无人水质监测船

#### 介绍
 **项目名称：基于NB-IOT的无人水质监测船** 

随着城市化的扩大和工业化的发展，部分水体受到严重污染，相关部门需要对水域开展质量监测，以实施有效监管。此外，养殖业的迅猛发展需要养殖户能够对养殖环境进行监测，以保证水质的安全提高养殖质量。为提高水质监测的智能化水平，本团队设计一款无人水质监测小船,以小船为载体，在 **实时操作系统 **FreeRTOS****  上搭载  ****STM32L4** 系列的MPU芯片** ，结合各种传感器和数据传输模块，能够对多种水质开展有效监测。 

**系统具有以下的功能和特点** ：
#### 
1、以太阳能电池进行供电，能够应用于各种户外场所。

2、以无人小船为监测平台，能够通过GPS和北斗双模模块的定位，通过电子罗盘和GPS配合行驶至指定区域。

3、能够监测多种水质信息，包括水温，pH值，含氧量，浊度，TDS等。

4、能够通过NB-IOT模块实现数据的远程传输，在平台上进行数据分析，达到实时监控的目的

为了保障小船的安全性，系统中增加一个能够实现远距离传输的433M模组，使得用户能够对小船进行控制


#### 基础架构
![输入图片说明](%E5%A4%A7%E6%A1%86%E6%9E%B6.jpg)

 **代码架构** 
![输入图片说明](ship_project/%E7%B3%BB%E7%BB%9F%E4%BB%A3%E7%A0%81%E6%9E%B6%E6%9E%84.jpg)
1.  Fork 本仓库
2.  新建 Feat_xxx 分支
3.  提交代码
4.  新建 Pull Request


#### 特技

1.  使用 Readme\_XXX.md 来支持不同的语言，例如 Readme\_en.md, Readme\_zh.md
2.  Gitee 官方博客 [blog.gitee.com](https://blog.gitee.com)
3.  你可以 [https://gitee.com/explore](https://gitee.com/explore) 这个地址来了解 Gitee 上的优秀开源项目
4.  [GVP](https://gitee.com/gvp) 全称是 Gitee 最有价值开源项目，是综合评定出的优秀开源项目
5.  Gitee 官方提供的使用手册 [https://gitee.com/help](https://gitee.com/help)
6.  Gitee 封面人物是一档用来展示 Gitee 会员风采的栏目 [https://gitee.com/gitee-stars/](https://gitee.com/gitee-stars/)
