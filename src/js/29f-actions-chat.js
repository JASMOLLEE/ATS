/* 動作表（聊天室）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b})=>({
   chatroom(){view.chatRoom=b.dataset.v;render()},
   chatsend(){chatSend()},
   chatretry(){chatStart()},
   chatdel(){const id=b.dataset.id;modal('刪除留言','<p>刪除後所有人都看不到這則留言。</p>',()=>{sb.from('chat').delete().eq('id',id).then(({error})=>{if(error)return toast('沒有刪除：'+error.message);chatRows=chatRows.filter(x=>x.id!==id);chatRefresh()})},'刪除')},
}));
