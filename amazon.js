/*
Class: CSCI390
Assignment: Amazon Reviews- Events
Author: Solange Correa
Date: 11-01-2024

Description:
This program analyzes Amazon reviews for mobile apps to find the average number of helpful and unhelpful votes that each review received.
Since the file is very large (1.3GB with over 5 million reviews), it reads the data one line at a time instead of loading the whole file at once—this keeps things efficient and avoids memory issues. 

The program uses:
- `readline` to read the file line by line,
- `big.js` to handle large numbers accurately, and
- `d3-dsv` to parse the TSV (tab-separated) format.
this program avoids loading the entire file at once, making it efficent for handling large data files.
*/

//Import necessary libraries for file handling, big numbers, and TSV format
import { tsvParseRows } from 'd3-dsv'; // To parse TSV (tab-separated values) data
import Big from 'big.js'; //For handling large numbers accurately
import fs from 'fs'; //For file handling
import readline from 'readline'; //To read the file line-by-line

//Initialize variables for acumulating helpful and unhelpful votes, using Big to handle large numbers
let totalHelpfulVotes = new Big(0); // Keeps track of total Helpful votes
let totalUnhelpfulVotes = new Big(0); //Keeps track of total Unhelpful votes
let count = 0;  //Counter for the number of reviews

//Create a line reader to process the file line by line
const lineReader = readline.createInterface({
  input: fs.createReadStream('/home/acc.besmera2/amazon_reviews_us_Mobile_Apps_v1_00.tsv'),
  crlfDelay: Infinity //Handles different line endings
});


//Process each line in the file
lineReader.on('line', (line) => {
  // Skip the first line which contains header
  if (count === 0) {
    count++;
    return;
  }

  // Split the line into individual columns using d3 to handle TSV format
  const row = tsvParseRows(line)[0];

  // Validate that the vote fields are valid numbers and safely parse helpful votes and total votes
  const helpfulVotes = !isNaN(row[7]) && row[7] !== '' ? new Big(row[7]) : new Big(0); //Helpful votes
  const totalVotes = !isNaN(row[8]) && row[8] !== '' ? new Big(row[8]) : new Big(0); //Unhelpful votes

  // Calculate unhelpful votes (total votes - helpful votes), but only if valid
  const unhelpfulVotes = totalVotes.gte(helpfulVotes) ? totalVotes.minus(helpfulVotes) : new Big(0);

  // Accumulate values or add the values to our totals
  totalHelpfulVotes = totalHelpfulVotes.plus(helpfulVotes);
  totalUnhelpfulVotes = totalUnhelpfulVotes.plus(unhelpfulVotes);
  count++;
});

//When done reading the file, calculate the averages
lineReader.on('close', () => {
  // Calculate average helpful and unhelpful votes per review
  const avgHelpful = totalHelpfulVotes.div(count - 1); //Exclude header line from count
  const avgUnhelpful = totalUnhelpfulVotes.div(count - 1);

  // Print results
  console.log(`Avg Helpful: ${avgHelpful.toString()}`);
  console.log(`Avg Unhelpful: ${avgUnhelpful.toString()}`);
});
