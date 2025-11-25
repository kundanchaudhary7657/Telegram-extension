console.log("%c[Extension] Disappearing Photo Injector Loaded", "color: #4CAF50");

// Wait for Telegram’s internal objects to load
function waitForMTProto() {
  return new Promise((resolve) => {
    const interval = setInterval(() => {
      if (window?.AppFilesManager && window?.mtproto2?.api) {
        clearInterval(interval);
        resolve();
      }
    }, 500);
  });
}

async function sendDisappearingPhoto(file, ttlSeconds = 5) {
  // Upload using Telegram's internal file uploader
  const uploaded = await window.AppFilesManager.uploadFile(file);

  console.log("Uploaded:", uploaded);

  // Get active chat peer (userId + accessHash)
  const peer = window.AppStateManager.state.dialogs.activePeer;
  const peerInfo = window.AppUsersManager.getUser(peer.userId);

  const inputPeer = {
    _: "inputPeerUser",
    user_id: peer.userId,
    access_hash: peerInfo.access_hash
  };

  // Build media object with TTL
  const media = {
    _: "inputMediaUploadedPhoto",
    file: {
      _: "inputFile",
      id: uploaded.id,
      parts: uploaded.parts,
      name: file.name,
      md5_checksum: uploaded.md5
    },
    ttl_seconds: ttlSeconds
  };

  // Send disappearing photo
  const result = await window.mtproto2.api.call("messages.sendMedia", {
    peer: inputPeer,
    media: media,
    message: "",
    random_id: BigInt(Date.now())
  });

  console.log("Disappearing photo sent:", result);
}

// Create UI button inside Telegram
function injectButton() {
  const btn = document.createElement("button");
  btn.innerText = "Send Disappearing Photo";
  btn.style.position = "fixed";
  btn.style.bottom = "20px";
  btn.style.right = "20px";
  btn.style.zIndex = "999999";
  btn.style.padding = "10px 15px";
  btn.style.background = "#0a84ff";
  btn.style.color = "#fff";
  btn.style.border = "none";
  btn.style.borderRadius = "10px";
  btn.style.cursor = "pointer";

  btn.onclick = async () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async () => {
      const file = input.files[0];
      if (file) {
        await sendDisappearingPhoto(file, 5);
      }
    };

    input.click();
  };

  document.body.appendChild(btn);
}

(async function () {
  await waitForMTProto();
  injectButton();
})();
