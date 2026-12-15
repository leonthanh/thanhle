// Tự mở SSH tunnel tới MySQL trên hosting trước khi chạy `npm run dev`.
// Chỉ chạy khi .env có SSH_TUNNEL; cần SSH key đã Authorize trong cPanel.
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const target = process.env.SSH_TUNNEL;
const sshPort = process.env.SSH_TUNNEL_PORT || '22';
const localPort = Number(process.env.DB_PORT) || 3307;
const keyFile = process.env.SSH_TUNNEL_KEY || path.join(os.homedir(), '.ssh', 'star_siec');

const isOpen = () =>
  new Promise((resolve) => {
    const socket = net.connect(localPort, '127.0.0.1');
    const done = (result) => {
      socket.destroy();
      resolve(result);
    };
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });

async function main() {
  if (!target) return;
  if (await isOpen()) {
    console.log(`[tunnel] Port ${localPort} đã mở sẵn.`);
    return;
  }

  // detached: tunnel vẫn sống khi nodemon khởi động lại hoặc dừng
  const ssh = spawn(
    'ssh',
    [
      '-N',
      '-L', `${localPort}:127.0.0.1:3306`,
      '-i', keyFile,
      '-p', sshPort,
      '-o', 'BatchMode=yes',
      '-o', 'ExitOnForwardFailure=yes',
      '-o', 'ServerAliveInterval=60',
      target,
    ],
    { detached: true, stdio: 'ignore', windowsHide: true }
  );
  let exited = false;
  ssh.once('exit', () => (exited = true));
  ssh.once('error', () => (exited = true));

  for (let i = 0; i < 30 && !exited; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (await isOpen()) {
      console.log(`[tunnel] Đã mở tunnel tới database (port ${localPort}).`);
      ssh.unref();
      return;
    }
  }

  if (!exited) ssh.kill();
  console.warn('[tunnel] Không mở được tunnel. Kiểm tra mạng và SSH key trong cPanel.');
}

main();
