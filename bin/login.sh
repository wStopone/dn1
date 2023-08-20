#!/bin/bash
echo -e "这是一个登入脚本\n"
test=$(git remote -v)
if [ "${test}" != "" ]; then
	echo -e "已连接${test}\n"
elif [ "${test}" == "" ]; then
	echo -e "未连接"
	read -p "输入链接地址:" address
	git remote add origin ${address}
	test=$(git remote -v)
	echo -e "已连接${test}\n"
fi

