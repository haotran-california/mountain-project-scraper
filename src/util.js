const cheerio = require('cheerio');
const axios = require('axios')
const { writeFile } = require('fs-extra');
const { gray, yellow } = require('chalk');

const INDENTATION = 2;

// Request the given url, load content into cheerio parser, handle errors
async function request(url, retries = 3) {
  try {
    const { data: html } = await axios.get(url, {
      headers: {
        'Connection': 'Keep-Alive',
      }
    });

    const reqData = cheerio.load(html);
    process.stdout.write(gray('+'));
    return reqData;

  } catch (err) {
    process.stdout.write(yellow('-'));

    if (retries === 0) throw err;
    return request(url, retries - 1);
  }
}

// Returns a promise that writes data to a file then resolvew with the data
function writeDataToFile(jsonData, fileName) {
  console.log(`\nSaving data to ${fileName}...`);
  const string = JSON.stringify(jsonData, null, INDENTATION);
  return writeFile(fileName, string, 'utf8')
    .then(() => console.log(`Data saved!`))
    .then(() => jsonData);
}

// Logging helper for promise chains
function promiseLog(message) {
  return value => {
    console.log(message);
    return value;
  }
}

// Remove empty fields from an object
function purgeEmptyFields(obj) {
  Object.keys(obj).forEach(key => {
    const val = obj[key];
    if (val === '' || val === false || val === undefined || val === null) {
      delete obj[key];
    }
  });
  return obj;
}

module.exports = { request, writeDataToFile, promiseLog, purgeEmptyFields };