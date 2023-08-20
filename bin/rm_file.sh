#!/bin/bash
echo -e "这是删除文件脚本\n"
#read -p "输入删除文件的名称:" file_name

test ! -e ${1} && echo "文件不存在"&& exit 0

if [ test -f ${1} ]; then
	git rm --cache ${1}
else
	git rm -r ${1}
fi

git commit -m "删除 ${1}"
git add ${1}
git stash
string=$(git push origin master)
result=$(git push origin master | grep 'error')
if [ "${result}" != "" ]; then
	echo -e "云端与本地需要同步，云端先更新了，现在进行拉取\n"
	git pull --rebase origin master
	echo -e "\a拉取完毕，进行同步\n"
	git push origin master
fi
exit 0
