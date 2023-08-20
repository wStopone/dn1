#!/bin/bash

git add ${1}
read -p "是否要上传本地库 y/n？" relust

if [ "${relust}" == "y" ]; then
	read -p "请输入提交备注:" relust
	git commit -m "${relust}"

	read -p "是否要上传远程仓库 y/n？" relust

	if [ "${relust}" == "y" ]; then
	        git pull --rebase origin master
		git push origin master

	elif [ "${relust}" == "n" ]; then
		echo "只上传本地库"
	else
		echo "请输入正确是指令y/n"
	fi

elif [ "${relust}" == "n" ]; then
	echo "只上传暂存库"
else
	echo "请输入正确的指令y/n"
fi

exit 0 

